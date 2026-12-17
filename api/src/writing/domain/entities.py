from dataclasses import dataclass, field
from typing import Literal

from .values import PASS_SCORE


SentenceStatus = Literal["pending", "passed"]


@dataclass(frozen=True)
class PracticeSession:
    id: int
    grammar: str
    created_at: str


@dataclass(frozen=True)
class Attempt:
    id: int
    sentence_id: int
    answer: str
    score: int
    feedback: str
    created_at: str
    right_answer: str | None = None

    @property
    def passed(self) -> bool:
        return self.score >= PASS_SCORE


@dataclass(frozen=True)
class PracticeSentence:
    id: int
    session_id: int
    text: str
    created_at: str
    attempts: tuple[Attempt, ...] = field(default=())
    status: SentenceStatus = "pending"
    model: str | None = None

    @property
    def passed(self) -> bool:
        return self.status == "passed"


@dataclass(frozen=True)
class Conversation:
    id: int
    grammar: str
    created_at: str
    sentences: tuple[PracticeSentence, ...] = field(default=())


@dataclass(frozen=True)
class SentenceSummary:
    """One row of the Write home list: a sentence with its grammar, state, best score and model."""

    id: int
    session_id: int
    text: str
    grammar: str
    status: SentenceStatus
    best_score: int | None
    attempts_count: int
    model: str | None
    created_at: str
