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
        audio = Audio(self._next_id, name, relative_path, script)
        self.items[self._next_id] = audio
        self._next_id += 1
        return audio

    def remove(self, relative_path):
        self.items = {
            i: a for i, a in self.items.items() if a.relative_path != relative_path
        }

    def paths(self):
        return {a.relative_path.value for a in self.items.values()}


class FakeAudioFolder:
    def __init__(self, found: list[FoundAudio] | None = None) -> None:
        self.found = found or []

    def scan(self):
        return list(self.found)


def found(path: str, script: str = "") -> FoundAudio:
    return FoundAudio(path.rsplit(".", 1)[0], RelativePath(path), script)
