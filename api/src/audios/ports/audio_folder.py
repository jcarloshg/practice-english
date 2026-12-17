from dataclasses import dataclass
from typing import Protocol

from ..domain.relative_path import RelativePath


@dataclass(frozen=True)
class FoundAudio:
    name: str
    relative_path: RelativePath
    script: str


class AudioFolder(Protocol):
    def scan(self) -> list[FoundAudio]: ...

    def save(self, filename: str, content: bytes) -> RelativePath:
        """Writes the audio file; raises AudioAlreadyExists or UnsupportedAudioFile."""
        ...

    def replace(self, relative_path: RelativePath, filename: str, content: bytes) -> RelativePath:
        """Swaps the audio file (same stem, maybe new extension); returns the new path."""
        ...

    def write_script(self, relative_path: RelativePath, script: str) -> None: ...

    def delete(self, relative_path: RelativePath) -> None:
        """Removes the audio file and its script."""
        ...
