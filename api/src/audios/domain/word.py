import re
from dataclasses import dataclass

from .errors import InvalidWord

_WORD = r"[^\W_]+(?:['-][^\W_]+)*"


def _normalize(text: str) -> str:
    return text.strip().replace("\u2019", "'").casefold()


@dataclass(frozen=True)
class Word:
    """A word stored in lowercase, so "Hello" and "hello" are the same word."""

    value: str

    def __post_init__(self) -> None:
        normalized = _normalize(self.value)
        if not re.fullmatch(_WORD, normalized):
            raise InvalidWord(f"Invalid word: {self.value!r}")
        object.__setattr__(self, "value", normalized)


def words_in(text: str) -> set[str]:
    return set(re.findall(_WORD, _normalize(text)))
