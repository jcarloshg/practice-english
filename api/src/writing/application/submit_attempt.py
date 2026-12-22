import logging

from ..domain.entities import Attempt
from ..domain.errors import SentenceNotFound
from ..domain.matching import matches_right_answer
from ..domain.values import PASS_SCORE, Answer, Feedback, RightAnswer, Score
from ..ports.practice_repository import PracticeRepository
from ..ports.writing_models import WritingModels
from ._model_calls import ask_for_evaluation

logger = logging.getLogger(__name__)

MATCH_FEEDBACK = "- Your answer matches the right answer."


class SubmitAttempt:
    """Scores the learner's English answer and saves the attempt.

    An answer equal to a right answer already given for the sentence passes without the model; otherwise the model
    scores it and the attempt is saved only if the reply is valid."""

    def __init__(self, repository: PracticeRepository, models: WritingModels) -> None:
        self._repository = repository
        self._models = models

    def execute(self, sentence_id: int, answer: str, model: str | None = None) -> Attempt:
        valid = Answer(answer)
        sentence = self._repository.get_sentence(sentence_id)
        if sentence is None:
            raise SentenceNotFound(sentence_id)
        session = self._repository.get_session(sentence.session_id)
        assert session is not None
        known = self._repository.right_answers(sentence.id)
        matched = matches_right_answer(valid.value, known)
        if matched is not None:
            logger.info("submit match sentence=%s", sentence.id)
            attempt = self._repository.add_attempt(sentence.id, valid, Score(100), Feedback(MATCH_FEEDBACK), RightAnswer(matched))
            self._repository.mark_passed(sentence.id)
            return attempt
        score, feedback, right_answer = ask_for_evaluation(self._models.select(model), session.grammar, sentence.text, valid.value, known)
        attempt = self._repository.add_attempt(sentence.id, valid, score, feedback, right_answer)
        if score.value >= PASS_SCORE:
            self._repository.mark_passed(sentence.id)
        return attempt
