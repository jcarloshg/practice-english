from dataclasses import dataclass

from .errors import InvalidAnswer, InvalidFeedback, InvalidGrammar, InvalidRightAnswer, InvalidScore, InvalidSentence

PASS_SCORE = 90
MAX_GRAMMAR = 200
MAX_ANSWER = 500
MAX_SENTENCE = 500
MAX_FEEDBACK = 2000
MAX_RIGHT_ANSWER = 500


def _clean(text: object, maximum: int, error: type[ValueError], label: str) -> str:
    if not isinstance(text, str):
        raise error(f"{label} must be text")
    value = text.strip()
    if not value:
        raise error(f"{label} is required")
    if len(value) > maximum:
        raise error(f"{label} must have at most {maximum} characters")
    return value


@dataclass(frozen=True)
class Grammar:
    value: str

    def __post_init__(self) -> None:
        object.__setattr__(self, "value", _clean(self.value, MAX_GRAMMAR, InvalidGrammar, "Grammar"))


@dataclass(frozen=True)
class Answer:
    value: str

    def __post_init__(self) -> None:
        object.__setattr__(self, "value", _clean(self.value, MAX_ANSWER, InvalidAnswer, "Answer"))


@dataclass(frozen=True)
class SentenceText:
    value: str

    def __post_init__(self) -> None:
        object.__setattr__(self, "value", _clean(self.value, MAX_SENTENCE, InvalidSentence, "Sentence"))


@dataclass(frozen=True)
class Feedback:
    value: str

    def __post_init__(self) -> None:
        object.__setattr__(self, "value", _clean(self.value, MAX_FEEDBACK, InvalidFeedback, "Feedback"))


@dataclass(frozen=True)
class RightAnswer:
    """The correct English translation the model suggests for the Spanish sentence."""

    value: str

    def __post_init__(self) -> None:
        object.__setattr__(self, "value", _clean(self.value, MAX_RIGHT_ANSWER, InvalidRightAnswer, "Right answer"))


@dataclass(frozen=True)
class Score:
    """An integer from 0 to 100. Floats and text are rejected, not rounded."""

    value: int

    def __post_init__(self) -> None:
        if isinstance(self.value, bool) or not isinstance(self.value, int) or not 0 <= self.value <= 100:
            raise InvalidScore(f"Score must be an integer from 0 to 100, got {self.value!r}")
