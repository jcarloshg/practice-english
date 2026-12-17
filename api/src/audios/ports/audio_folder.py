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
