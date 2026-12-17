from dataclasses import dataclass

from ..ports.word_click_repository import WordClickRepository

DEFAULT_LIMIT = 10


@dataclass(frozen=True)
class TopWord:
    word: str
    clicks: int


class GetTopWords:
    """The words clicked most, summed over all audios; ties are ordered alphabetically."""

    def __init__(self, clicks: WordClickRepository) -> None:
        self._clicks = clicks

    def execute(self, limit: int = DEFAULT_LIMIT) -> list[TopWord]:
        return [TopWord(word, clicks) for word, clicks in self._clicks.top(limit)]
