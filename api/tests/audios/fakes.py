from src.audios.domain.errors import AudioAlreadyExists
from src.audios.domain.audio import Audio
from src.audios.domain.relative_path import RelativePath
from src.audios.ports.audio_folder import FoundAudio


class InMemoryAudioRepository:
    def __init__(self) -> None:
        self.items: dict[int, Audio] = {}
        self._next_id = 1

    def list(self):
        return list(self.items.values())

    def get(self, audio_id):
        return self.items.get(audio_id)

    def add(self, name, relative_path, script):
        audio = Audio(self._next_id, name, relative_path, script, "2026-01-01T00:00:00+00:00", "2026-01-01T00:00:00+00:00")
        self.items[self._next_id] = audio
        self._next_id += 1
        return audio

    def remove(self, relative_path):
        self.items = {
            i: a for i, a in self.items.items() if a.relative_path != relative_path
        }

    def update(self, audio_id, relative_path, script):
        old = self.items[audio_id]
        self.items[audio_id] = Audio(audio_id, old.name, relative_path, script, old.created_at, "2026-02-01T00:00:00+00:00")
        return self.items[audio_id]

    def delete(self, audio_id):
        self.items.pop(audio_id, None)

    def paths(self):
        return {a.relative_path.value for a in self.items.values()}


class FakeAudioFolder:
    def __init__(self, found: list[FoundAudio] | None = None) -> None:
        self.found = found or []

    def scan(self):
        return list(self.found)

    def save(self, filename, content):
        self.files = getattr(self, "files", {})
        if filename in self.files:
            raise AudioAlreadyExists(filename)
        self.files[filename] = content
        return RelativePath(filename)

    def replace(self, relative_path, filename, content):
        self.files = getattr(self, "files", {})
        self.files.pop(relative_path.value, None)
        new = relative_path.value.rsplit(".", 1)[0] + "." + filename.rsplit(".", 1)[1]
        self.files[new] = content
        return RelativePath(new)

    def write_script(self, relative_path, script):
        self.scripts = getattr(self, "scripts", {})
        self.scripts[relative_path.value] = script

    def delete(self, relative_path):
        self.deleted = getattr(self, "deleted", [])
        self.deleted.append(relative_path.value)


def found(path: str, script: str = "") -> FoundAudio:
    return FoundAudio(path.rsplit(".", 1)[0], RelativePath(path), script)
