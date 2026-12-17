from dataclasses import dataclass
from collections.abc import Sequence
from typing import Protocol


@dataclass(frozen=True)
class Evaluation:
    """What the model says about an answer. Not yet validated: the use case builds Score, Feedback and RightAnswer from it."""

    score: object
    feedback: object
    right_answer: object = None


class WritingModel(Protocol):
    @property
    def name(self) -> str: ...

    def generate_sentence(self, grammar: str) -> object: ...

    def evaluate(
        self, grammar: str, sentence: str, answer: str, known_right_answers: Sequence[str] = ()
    ) -> Evaluation: ...
