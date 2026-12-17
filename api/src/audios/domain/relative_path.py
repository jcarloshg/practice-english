from dataclasses import dataclass
from pathlib import PurePosixPath

from .errors import InvalidRelativePath


@dataclass(frozen=True)
class RelativePath:
    value: str

    def __post_init__(self) -> None:
        normalized = self.value.replace("\\", "/").strip()
        path = PurePosixPath(normalized)
        if not normalized or path.is_absolute() or ".." in path.parts:
            raise InvalidRelativePath(f"Invalid relative path: {self.value!r}")
        object.__setattr__(self, "value", path.as_posix())
