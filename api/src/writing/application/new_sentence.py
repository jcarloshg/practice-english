from ..domain.entities import Conversation
from ..domain.errors import ModelError, SessionNotFound
from ..ports.practice_repository import PracticeRepository
from ..ports.writing_models import WritingModels
from ._model_calls import ask_for_sentence


class NewSentence:
    """Adds another Spanish sentence on the grammar of an existing session."""

    def __init__(self, repository: PracticeRepository, models: WritingModels) -> None:
        self._repository = repository
        self._models = models

    def execute(self, session_id: int, model: str | None = None) -> Conversation:
        session = self._repository.get_session(session_id)
        if session is None:
            raise SessionNotFound(session_id)
        try:
            chosen = self._models.select(model)
            text = ask_for_sentence(chosen, session.grammar)
        except ModelError as error:
            error.session_id = session.id
            raise
        self._repository.add_sentence(session.id, text, chosen.name)
        conversation = self._repository.conversation(session.id)
        assert conversation is not None
        return conversation
