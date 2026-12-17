from pathlib import Path

from ..domain.errors import AudioAlreadyExists, InvalidRelativePath, UnsupportedAudioFile
from ..domain.relative_path import RelativePath
from ..ports.audio_folder import FoundAudio

SUPPORTED_EXTENSIONS = {".mp3", ".wav", ".ogg", ".m4a"}


class FileSystemAudioFolder:
    def __init__(self, root: Path) -> None:
        self._root = root.resolve()

    def scan(self) -> list[FoundAudio]:
        if not self._root.is_dir():
            return []
        found = []
        for file in sorted(self._root.rglob("*")):
            if file.suffix.lower() not in SUPPORTED_EXTENSIONS or not file.is_file():
                continue
            resolved = file.resolve()
            if not resolved.is_relative_to(self._root):  # symlink escaping the folder
                continue
            found.append(
                FoundAudio(
                    name=file.stem,
                    relative_path=RelativePath(file.relative_to(self._root).as_posix()),
                    script=self._read_script(file),
                )
            )
        return found

    def _read_script(self, audio: Path) -> str:
        script = audio.with_suffix(".txt")
        if script.is_file() and script.resolve().is_relative_to(self._root):
            return script.read_text(encoding="utf-8").strip()
        return ""

    def _target(self, filename: str) -> Path:
        name = Path(filename.replace("\\", "/")).name
        if name != filename or not Path(name).stem:
            raise InvalidRelativePath(f"Invalid file name: {filename!r}")
        if Path(name).suffix.lower() not in SUPPORTED_EXTENSIONS:
            raise UnsupportedAudioFile(f"Unsupported audio file: {filename!r}")
        return self._root / name

    def save(self, filename: str, content: bytes) -> RelativePath:
        target = self._target(filename)
        if target.exists():
            raise AudioAlreadyExists(filename)
        self._root.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content)
        return RelativePath(target.name)

    def replace(self, relative_path: RelativePath, filename: str, content: bytes) -> RelativePath:
        current = self._root / relative_path.value
        new_name = current.with_suffix(Path(filename).suffix.lower()).name
        target = self._target(new_name)
        if target != current and target.exists():
            raise AudioAlreadyExists(new_name)
        target.write_bytes(content)
        if target != current:
            current.unlink(missing_ok=True)
        return RelativePath(target.relative_to(self._root).as_posix())

    def write_script(self, relative_path: RelativePath, script: str) -> None:
        (self._root / relative_path.value).with_suffix(".txt").write_text(script, encoding="utf-8")

    def delete(self, relative_path: RelativePath) -> None:
        audio = self._root / relative_path.value
        audio.unlink(missing_ok=True)
        audio.with_suffix(".txt").unlink(missing_ok=True)
