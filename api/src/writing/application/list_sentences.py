from ..domain.entities import SentenceSummary
from ..ports.practice_repository import PracticeRepository

MAX_LIMIT = 100


class ListSentences:
    """Every sentence the learner has practiced, newest first, for the Write home list."""

    def __init__(self, repository: PracticeRepository) -> None:
        self._repository = repository

    def execute(self, limit: int = MAX_LIMIT) -> list[SentenceSummary]:
        return self._repository.list_sentences(max(1, min(limit, MAX_LIMIT)))
