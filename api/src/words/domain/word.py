import re
from dataclasses import dataclass

from .errors import InvalidWord

MAX_LENGTH = 50
_VALID = re.compile(r"[^\W_]+(?:['-][^\W_]+)*")  # letters/digits, inner ' or -


@dataclass(frozen=True)
class Word:
    value: str

    def __post_init__(self) -> None:
        # Edge punctuation is dropped so "Hello," and "hello" count as the same word.
        normalized = self.value.strip().lower().strip("'-.,;:!?\"()[]¿¡")
        if not normalized or len(normalized) > MAX_LENGTH or not _VALID.fullmatch(normalized):
            raise InvalidWord(f"Invalid word: {self.value!r}")
        object.__setattr__(self, "value", normalized)


@dataclass(frozen=True)
class DifficultWord:
    word: str
    count: int
