from dataclasses import dataclass

from .relative_path import RelativePath


@dataclass(frozen=True)
class Audio:
    id: int
    name: str
    relative_path: RelativePath
    script: str = ""
    created_at: str | None = None
    updated_at: str | None = None
