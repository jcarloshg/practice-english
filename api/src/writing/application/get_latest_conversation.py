from ..domain.entities import Conversation
from ..domain.errors import SessionNotFound
from ..ports.practice_repository import PracticeRepository


class GetLatestConversation:
    """The newest session, so the learner can resume where they left off."""

    def __init__(self, repository: PracticeRepository) -> None:
        self._repository = repository

    def execute(self) -> Conversation:
        session_id = self._repository.latest_session_id()
        if session_id is None:
            raise SessionNotFound("no sessions")
        conversation = self._repository.conversation(session_id)
        assert conversation is not None
        return conversation
