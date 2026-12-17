from ..domain.entities import Conversation
from ..domain.errors import ModelError
from ..domain.values import Grammar
from ..ports.practice_repository import PracticeRepository
from ..ports.writing_model import WritingModel
from ._model_calls import ask_for_sentence


class StartPractice:
    """Saves the grammar the learner wants, then asks the model for a first Spanish sentence."""

    def __init__(self, repository: PracticeRepository, model: WritingModel) -> None:
        self._repository = repository
        self._model = model

    def execute(self, grammar: str) -> Conversation:
        valid = Grammar(grammar)
        session = self._repository.add_session(valid)
        try:
            text = ask_for_sentence(self._model, valid.value)
        except ModelError as error:
            error.session_id = session.id
            raise
        self._repository.add_sentence(session.id, text, self._model.name)
        conversation = self._repository.conversation(session.id)
        assert conversation is not None
        return conversation
