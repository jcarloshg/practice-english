from dataclasses import dataclass, field

from .values import PASS_SCORE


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

    @property
    def passed(self) -> bool:
        return any(attempt.passed for attempt in self.attempts)


@dataclass(frozen=True)
class Conversation:
    id: int
    grammar: str
    created_at: str
    sentences: tuple[PracticeSentence, ...] = field(default=())
