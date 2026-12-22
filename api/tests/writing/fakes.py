from dataclasses import replace

from src.writing.domain.errors import ModelNotAvailable
from src.writing.domain.entities import Attempt, Conversation, PracticeSentence, PracticeSession, SentenceSummary
from src.writing.ports.writing_model import Evaluation

NOW = "2026-12-17T10:00:00Z"
DEFAULT_RIGHT_ANSWER = "I have lived here."


class FakeWritingModel:
    """Replies are scripted: a value is returned, an Exception is raised. The last reply repeats."""

    def __init__(
        self, sentences=("Yo he vivido aquí.",), evaluations=(Evaluation(72, "Use the present perfect."),), name="fake-model"
    ):
        self.name = name
        self._sentences = list(sentences)
        self._evaluations = list(evaluations)
        self.sentence_calls: list[str] = []
        self.evaluate_calls: list[tuple[str, str, str]] = []
        self.known_right_answers_calls: list[tuple[str, ...]] = []

    @staticmethod
    def _next(queue):
        item = queue.pop(0) if len(queue) > 1 else queue[0]
        if isinstance(item, Exception):
            raise item
        return item

    def generate_sentence(self, grammar):
        self.sentence_calls.append(grammar)
        return self._next(self._sentences)

    def evaluate(self, grammar, sentence, answer, known_right_answers=()):
        self.evaluate_calls.append((grammar, sentence, answer))
        self.known_right_answers_calls.append(tuple(known_right_answers))
        evaluation = self._next(self._evaluations)
        # Most tests do not care about the right answer: give a valid one unless the test sets its own value.
        return replace(evaluation, right_answer=DEFAULT_RIGHT_ANSWER) if evaluation.right_answer is None else evaluation


class FakeWritingModels:
    """The first model is the default. `failure` is raised when the list is needed, as if Ollama were down."""

    def __init__(self, *models, default=True, failure=None):
        self._models = list(models) or [FakeWritingModel()]
        self._has_default = default
        self.failure = failure
        self.selected: list[str | None] = []

    def select(self, name):
        self.selected.append(name)
        if name is None:
            return self._models[0]
        if self.failure:
            raise self.failure
        found = next((m for m in self._models if m.name == name), None)
        if found is None:
            raise ModelNotAvailable(name)
        return found

    def available(self):
        if self.failure:
            raise self.failure
        return sorted(m.name for m in self._models), self._models[0].name if self._has_default else None


class InMemoryPracticeRepository:
    def __init__(self):
        self.sessions: list[PracticeSession] = []
        self.sentences: list[PracticeSentence] = []
        self.attempts: list[Attempt] = []

    def add_session(self, grammar):
        session = PracticeSession(len(self.sessions) + 1, grammar.value, NOW)
        self.sessions.append(session)
        return session

    def add_sentence(self, session_id, text, model=None):
        sentence = PracticeSentence(len(self.sentences) + 1, session_id, text.value, NOW, model=model)
        self.sentences.append(sentence)
        return sentence

    def mark_passed(self, sentence_id):
        self.sentences = [replace(s, status="passed") if s.id == sentence_id else s for s in self.sentences]

    def list_sentences(self, limit):
        rows = []
        for s in reversed(self.sentences):
            scores = [a.score for a in self.attempts if a.sentence_id == s.id]
            grammar = self.get_session(s.session_id).grammar
            rows.append(
                SentenceSummary(s.id, s.session_id, s.text, grammar, s.status, max(scores, default=None), len(scores), s.model, s.created_at)
            )
        return rows[:limit]

    def add_attempt(self, sentence_id, answer, score, feedback, right_answer=None):
        attempt = Attempt(
            len(self.attempts) + 1, sentence_id, answer.value, score.value, feedback.value, NOW, right_answer.value if right_answer else None
        )
        self.attempts.append(attempt)
        return attempt

    def right_answers(self, sentence_id):
        found = [a.right_answer for a in reversed(self.attempts) if a.sentence_id == sentence_id and a.right_answer]
        return list(dict.fromkeys(found))

    def get_session(self, session_id):
        return next((s for s in self.sessions if s.id == session_id), None)

    def get_sentence(self, sentence_id):
        return next((s for s in self.sentences if s.id == sentence_id), None)

    def conversation(self, session_id):
        session = self.get_session(session_id)
        if session is None:
            return None
        sentences = tuple(
            replace(s, attempts=tuple(a for a in self.attempts if a.sentence_id == s.id))
            for s in self.sentences
            if s.session_id == session_id
        )
        return Conversation(session.id, session.grammar, session.created_at, sentences)

    def latest_session_id(self):
        return self.sessions[-1].id if self.sessions else None
