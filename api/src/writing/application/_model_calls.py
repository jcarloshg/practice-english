from collections.abc import Callable, Sequence
from typing import TypeVar

from ..domain.errors import InvalidFeedback, InvalidModelReply, InvalidRightAnswer, InvalidScore, InvalidSentence
from ..domain.values import Feedback, RightAnswer, Score, SentenceText
from ..ports.writing_model import Evaluation, WritingModel

T = TypeVar("T")


def with_one_retry(call: Callable[[], T]) -> T:
    """Small models sometimes answer badly: ask once more. Unavailable and timeout are not retried."""
    try:
        return call()
    except InvalidModelReply:
        return call()


def ask_for_sentence(model: WritingModel, grammar: str) -> SentenceText:
    def call() -> SentenceText:
        try:
            return SentenceText(model.generate_sentence(grammar))  # type: ignore[arg-type]
        except InvalidSentence as error:
            raise InvalidModelReply(str(error)) from error

    return with_one_retry(call)


def ask_for_evaluation(
    model: WritingModel, grammar: str, sentence: str, answer: str, known_right_answers: Sequence[str] = ()
) -> tuple[Score, Feedback, RightAnswer]:
    def call() -> tuple[Score, Feedback, RightAnswer]:
        evaluation: Evaluation = model.evaluate(grammar, sentence, answer, known_right_answers)
        try:
            return Score(evaluation.score), Feedback(evaluation.feedback), RightAnswer(evaluation.right_answer)  # type: ignore[arg-type]
        except (InvalidScore, InvalidFeedback, InvalidRightAnswer) as error:
            raise InvalidModelReply(str(error)) from error

    return with_one_retry(call)
