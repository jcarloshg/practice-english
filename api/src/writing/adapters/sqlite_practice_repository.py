import sqlite3
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

from ..domain.entities import Attempt, Conversation, PracticeSentence, PracticeSession
from ..domain.values import Answer, Feedback, Grammar, Score, SentenceText

_SCHEMA = """
CREATE TABLE IF NOT EXISTS write_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    grammar TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS write_sentences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES write_sessions(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS write_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sentence_id INTEGER NOT NULL REFERENCES write_sentences(id) ON DELETE CASCADE,
    answer TEXT NOT NULL,
    score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    feedback TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_write_sentences_session ON write_sentences(session_id);
CREATE INDEX IF NOT EXISTS idx_write_attempts_sentence ON write_attempts(sentence_id);
"""


def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


class SqlitePracticeRepository:
    def __init__(self, db_path: Path) -> None:
        self._db_path = db_path
        with closing(self._connect()) as conn, conn:
            conn.executescript(_SCHEMA)

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self._db_path)
        conn.execute("PRAGMA foreign_keys = ON")
        return conn

    def add_session(self, grammar: Grammar) -> PracticeSession:
        created = _now()
        with closing(self._connect()) as conn, conn:
            cursor = conn.execute("INSERT INTO write_sessions (grammar, created_at) VALUES (?, ?)", (grammar.value, created))
            return PracticeSession(cursor.lastrowid, grammar.value, created)

    def add_sentence(self, session_id: int, text: SentenceText) -> PracticeSentence:
        created = _now()
        with closing(self._connect()) as conn, conn:
            cursor = conn.execute(
                "INSERT INTO write_sentences (session_id, text, created_at) VALUES (?, ?, ?)", (session_id, text.value, created)
            )
            return PracticeSentence(cursor.lastrowid, session_id, text.value, created)

    def add_attempt(self, sentence_id: int, answer: Answer, score: Score, feedback: Feedback) -> Attempt:
        created = _now()
        with closing(self._connect()) as conn, conn:
            cursor = conn.execute(
                "INSERT INTO write_attempts (sentence_id, answer, score, feedback, created_at) VALUES (?, ?, ?, ?, ?)",
                (sentence_id, answer.value, score.value, feedback.value, created),
            )
            return Attempt(cursor.lastrowid, sentence_id, answer.value, score.value, feedback.value, created)

    def get_session(self, session_id: int) -> PracticeSession | None:
        with closing(self._connect()) as conn:
            row = conn.execute("SELECT id, grammar, created_at FROM write_sessions WHERE id = ?", (session_id,)).fetchone()
        return PracticeSession(*row) if row else None

    def get_sentence(self, sentence_id: int) -> PracticeSentence | None:
        with closing(self._connect()) as conn:
            row = conn.execute(
                "SELECT id, session_id, text, created_at FROM write_sentences WHERE id = ?", (sentence_id,)
            ).fetchone()
        return PracticeSentence(*row) if row else None

    def conversation(self, session_id: int) -> Conversation | None:
        session = self.get_session(session_id)
        if session is None:
            return None
        with closing(self._connect()) as conn:
            sentence_rows = conn.execute(
                "SELECT id, session_id, text, created_at FROM write_sentences WHERE session_id = ? ORDER BY id", (session_id,)
            ).fetchall()
            attempt_rows = conn.execute(
                "SELECT a.id, a.sentence_id, a.answer, a.score, a.feedback, a.created_at FROM write_attempts a "
                "JOIN write_sentences s ON s.id = a.sentence_id WHERE s.session_id = ? ORDER BY a.id",
                (session_id,),
            ).fetchall()
        attempts: dict[int, list[Attempt]] = {}
        for row in attempt_rows:
            attempts.setdefault(row[1], []).append(Attempt(*row))
        sentences = tuple(PracticeSentence(*row, tuple(attempts.get(row[0], []))) for row in sentence_rows)
        return Conversation(session.id, session.grammar, session.created_at, sentences)

    def latest_session_id(self) -> int | None:
        with closing(self._connect()) as conn:
            row = conn.execute("SELECT MAX(id) FROM write_sessions").fetchone()
        return row[0]
