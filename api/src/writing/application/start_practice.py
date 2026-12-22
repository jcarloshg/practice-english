from ..domain.entities import Conversation
from ..domain.errors import ModelError
from ..domain.values import Grammar
from ..ports.practice_repository import PracticeRepository
from ..ports.writing_models import WritingModels
from ._model_calls import ask_for_sentence


class StartPractice:
    """Saves the grammar the learner wants, then asks the model for a first Spanish sentence."""

    def __init__(self, repository: PracticeRepository, models: WritingModels) -> None:
        self._repository = repository
        self._models = models

    def execute(self, grammar: str, model: str | None = None) -> Conversation:
        valid = Grammar(grammar)
        chosen = self._models.select(model)  # before saving: a rejected model leaves nothing behind
        session = self._repository.add_session(valid)
        try:
            text = ask_for_sentence(chosen, valid.value)
        except ModelError as error:
            error.session_id = session.id
            raise
        self._repository.add_sentence(session.id, text, chosen.name)
        conversation = self._repository.conversation(session.id)
        assert conversation is not None
        return conversation
