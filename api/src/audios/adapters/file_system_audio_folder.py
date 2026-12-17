from pathlib import Path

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
