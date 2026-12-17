from ..domain.entities import Conversation
from ..domain.errors import SessionNotFound
from ..ports.practice_repository import PracticeRepository


class GetConversation:
    def __init__(self, repository: PracticeRepository) -> None:
        self._repository = repository

    def execute(self, session_id: int) -> Conversation:
        conversation = self._repository.conversation(session_id)
        if conversation is None:
            raise SessionNotFound(session_id)
        return conversation
