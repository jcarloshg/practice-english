from ..domain.entities import Attempt
from ..domain.errors import SentenceNotFound
from ..domain.values import PASS_SCORE, Answer
from ..ports.practice_repository import PracticeRepository
from ..ports.writing_model import WritingModel
from ._model_calls import ask_for_evaluation


class SubmitAttempt:
    """Scores the learner's English answer with the model and saves the attempt only if the reply is valid."""

    def __init__(self, repository: PracticeRepository, model: WritingModel) -> None:
        self._repository = repository
        self._model = model

    def execute(self, sentence_id: int, answer: str) -> Attempt:
        valid = Answer(answer)
        sentence = self._repository.get_sentence(sentence_id)
        if sentence is None:
            raise SentenceNotFound(sentence_id)
        session = self._repository.get_session(sentence.session_id)
        assert session is not None
        score, feedback, right_answer = ask_for_evaluation(self._model, session.grammar, sentence.text, valid.value)
        attempt = self._repository.add_attempt(sentence.id, valid, score, feedback, right_answer)
        if score.value >= PASS_SCORE:
            self._repository.mark_passed(sentence.id)
        return attempt
