from typing import Protocol

from ..domain.word import Word


class WordClickRepository(Protocol):
    def increment(self, audio_id: int, word: Word) -> int: ...

    def counts(self, audio_id: int) -> dict[str, int]: ...

    def top(self, limit: int) -> list[tuple[str, int]]: ...
