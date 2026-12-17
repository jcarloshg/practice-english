from ..domain.entities import Conversation
from ..domain.errors import ModelError, SessionNotFound
from ..ports.practice_repository import PracticeRepository
from ..ports.writing_model import WritingModel
from ._model_calls import ask_for_sentence


class NewSentence:
    """Adds another Spanish sentence on the grammar of an existing session."""

    def __init__(self, repository: PracticeRepository, model: WritingModel) -> None:
        self._repository = repository
        self._model = model

    def execute(self, session_id: int) -> Conversation:
        session = self._repository.get_session(session_id)
        if session is None:
            raise SessionNotFound(session_id)
        try:
            text = ask_for_sentence(self._model, session.grammar)
        except ModelError as error:
            error.session_id = session.id
            raise
        self._repository.add_sentence(session.id, text, self._model.name)
        conversation = self._repository.conversation(session.id)
        assert conversation is not None
        return conversation
