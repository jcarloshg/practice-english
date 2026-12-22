from pydantic import BaseModel

from ...domain.entities import Attempt, Conversation, PracticeSentence, SentenceSummary


class ModelIn(BaseModel):
    model: str | None = None


class GrammarIn(ModelIn):
    grammar: str


class AnswerIn(ModelIn):
    answer: str


class ModelsOut(BaseModel):
    models: list[str]
    default: str | None


class AttemptOut(BaseModel):
    id: int
    answer: str
    score: int
    feedback: str
    right_answer: str | None
    passed: bool
    created_at: str

    @classmethod
    def from_domain(cls, attempt: Attempt) -> "AttemptOut":
        return cls(
            id=attempt.id,
            answer=attempt.answer,
            score=attempt.score,
            feedback=attempt.feedback,
            right_answer=attempt.right_answer,
            passed=attempt.passed,
            created_at=attempt.created_at,
        )


class SentenceOut(BaseModel):
    id: int
    text: str
    passed: bool
    status: str
    model: str | None
    attempts: list[AttemptOut]

    @classmethod
    def from_domain(cls, sentence: PracticeSentence) -> "SentenceOut":
        return cls(
            id=sentence.id,
            text=sentence.text,
            passed=sentence.passed,
            status=sentence.status,
            model=sentence.model,
            attempts=[AttemptOut.from_domain(a) for a in sentence.attempts],
        )


class ConversationOut(BaseModel):
    id: int
    grammar: str
    created_at: str
    sentences: list[SentenceOut]

    @classmethod
    def from_domain(cls, conversation: Conversation) -> "ConversationOut":
        return cls(
            id=conversation.id,
            grammar=conversation.grammar,
            created_at=conversation.created_at,
            sentences=[SentenceOut.from_domain(s) for s in conversation.sentences],
        )


class SentenceSummaryOut(BaseModel):
    id: int
    session_id: int
    text: str
    grammar: str
    status: str
    best_score: int | None
    attempts_count: int
    model: str | None
    created_at: str

    @classmethod
    def from_domain(cls, summary: SentenceSummary) -> "SentenceSummaryOut":
        return cls(**summary.__dict__)
