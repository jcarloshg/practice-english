from dataclasses import replace

from src.writing.domain.entities import Attempt, Conversation, PracticeSentence, PracticeSession
from src.writing.ports.writing_model import Evaluation

NOW = "2026-12-17T10:00:00Z"


class FakeWritingModel:
    """Replies are scripted: a value is returned, an Exception is raised. The last reply repeats."""

    def __init__(self, sentences=("Yo he vivido aquí.",), evaluations=(Evaluation(72, "Use the present perfect."),)):
        self._sentences = list(sentences)
        self._evaluations = list(evaluations)
        self.sentence_calls: list[str] = []
        self.evaluate_calls: list[tuple[str, str, str]] = []

    @staticmethod
    def _next(queue):
        item = queue.pop(0) if len(queue) > 1 else queue[0]
        if isinstance(item, Exception):
            raise item
        return item

    def generate_sentence(self, grammar):
        self.sentence_calls.append(grammar)
        return self._next(self._sentences)

    def evaluate(self, grammar, sentence, answer):
        self.evaluate_calls.append((grammar, sentence, answer))
        return self._next(self._evaluations)


class InMemoryPracticeRepository:
    def __init__(self):
        self.sessions: list[PracticeSession] = []
        self.sentences: list[PracticeSentence] = []
        self.attempts: list[Attempt] = []

    def add_session(self, grammar):
        session = PracticeSession(len(self.sessions) + 1, grammar.value, NOW)
        self.sessions.append(session)
        return session

    def add_sentence(self, session_id, text):
        sentence = PracticeSentence(len(self.sentences) + 1, session_id, text.value, NOW)
        self.sentences.append(sentence)
        return sentence

    def add_attempt(self, sentence_id, answer, score, feedback):
        attempt = Attempt(len(self.attempts) + 1, sentence_id, answer.value, score.value, feedback.value, NOW)
        self.attempts.append(attempt)
        return attempt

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
