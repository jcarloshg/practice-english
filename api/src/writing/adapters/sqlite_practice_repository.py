import sqlite3
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

from ..domain.entities import Attempt, Conversation, PracticeSentence, PracticeSession, SentenceSummary
from ..domain.values import PASS_SCORE, Answer, Feedback, Grammar, RightAnswer, Score, SentenceText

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
    created_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'passed')),
    model TEXT
);
CREATE TABLE IF NOT EXISTS write_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sentence_id INTEGER NOT NULL REFERENCES write_sentences(id) ON DELETE CASCADE,
    answer TEXT NOT NULL,
    score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    feedback TEXT NOT NULL,
    created_at TEXT NOT NULL,
    right_answer TEXT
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
            self._add_missing_columns(conn)

    @staticmethod
    def _add_missing_columns(conn: sqlite3.Connection) -> None:
        """Databases made before f14 lack `status` and `model`: add them once, keeping every row (ADR-002)."""
        attempt_columns = {row[1] for row in conn.execute("PRAGMA table_info(write_attempts)")}
        if "right_answer" not in attempt_columns:
            conn.execute("ALTER TABLE write_attempts ADD COLUMN right_answer TEXT")
        columns = {row[1] for row in conn.execute("PRAGMA table_info(write_sentences)")}
        if "model" not in columns:
            conn.execute("ALTER TABLE write_sentences ADD COLUMN model TEXT")
        if "status" not in columns:
            conn.execute(
                "ALTER TABLE write_sentences ADD COLUMN status TEXT NOT NULL DEFAULT 'pending' "
                "CHECK (status IN ('pending', 'passed'))"
            )
            conn.execute(
                "UPDATE write_sentences SET status = 'passed' "
                "WHERE id IN (SELECT sentence_id FROM write_attempts WHERE score >= ?)",
                (PASS_SCORE,),
            )

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self._db_path)
        conn.execute("PRAGMA foreign_keys = ON")
        return conn

    def add_session(self, grammar: Grammar) -> PracticeSession:
        created = _now()
        with closing(self._connect()) as conn, conn:
            cursor = conn.execute("INSERT INTO write_sessions (grammar, created_at) VALUES (?, ?)", (grammar.value, created))
            return PracticeSession(cursor.lastrowid, grammar.value, created)

    def add_sentence(self, session_id: int, text: SentenceText, model: str | None = None) -> PracticeSentence:
        created = _now()
        with closing(self._connect()) as conn, conn:
            cursor = conn.execute(
                "INSERT INTO write_sentences (session_id, text, created_at, model) VALUES (?, ?, ?, ?)",
                (session_id, text.value, created, model),
            )
            return PracticeSentence(cursor.lastrowid, session_id, text.value, created, model=model)

    def mark_passed(self, sentence_id: int) -> None:
        with closing(self._connect()) as conn, conn:
            conn.execute("UPDATE write_sentences SET status = 'passed' WHERE id = ?", (sentence_id,))

    def list_sentences(self, limit: int) -> list[SentenceSummary]:
        with closing(self._connect()) as conn:
            rows = conn.execute(
                "SELECT s.id, s.session_id, s.text, w.grammar, s.status, MAX(a.score), COUNT(a.id), s.model, s.created_at "
                "FROM write_sentences s JOIN write_sessions w ON w.id = s.session_id "
                "LEFT JOIN write_attempts a ON a.sentence_id = s.id "
                "GROUP BY s.id ORDER BY s.id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [SentenceSummary(*row) for row in rows]

    def add_attempt(
        self, sentence_id: int, answer: Answer, score: Score, feedback: Feedback, right_answer: RightAnswer | None = None
    ) -> Attempt:
        created = _now()
        with closing(self._connect()) as conn, conn:
            cursor = conn.execute(
                "INSERT INTO write_attempts (sentence_id, answer, score, feedback, created_at, right_answer) VALUES (?, ?, ?, ?, ?, ?)",
                (sentence_id, answer.value, score.value, feedback.value, created, right_answer.value if right_answer else None),
            )
            return Attempt(
                cursor.lastrowid, sentence_id, answer.value, score.value, feedback.value, created,
                right_answer.value if right_answer else None,
            )

    def right_answers(self, sentence_id: int) -> list[str]:
        with closing(self._connect()) as conn:
            rows = conn.execute(
                "SELECT right_answer FROM write_attempts WHERE sentence_id = ? AND right_answer IS NOT NULL GROUP BY right_answer ORDER BY MAX(id) DESC",
                (sentence_id,),
            ).fetchall()
        return [row[0] for row in rows]

    def get_session(self, session_id: int) -> PracticeSession | None:
        with closing(self._connect()) as conn:
            row = conn.execute("SELECT id, grammar, created_at FROM write_sessions WHERE id = ?", (session_id,)).fetchone()
        return PracticeSession(*row) if row else None

    def get_sentence(self, sentence_id: int) -> PracticeSentence | None:
        with closing(self._connect()) as conn:
            row = conn.execute(
                "SELECT id, session_id, text, created_at, status, model FROM write_sentences WHERE id = ?", (sentence_id,)
            ).fetchone()
        return PracticeSentence(*row[:4], status=row[4], model=row[5]) if row else None

    def conversation(self, session_id: int) -> Conversation | None:
        session = self.get_session(session_id)
        if session is None:
            return None
        with closing(self._connect()) as conn:
            sentence_rows = conn.execute(
                "SELECT id, session_id, text, created_at, status, model FROM write_sentences WHERE session_id = ? ORDER BY id", (session_id,)
            ).fetchall()
            attempt_rows = conn.execute(
                "SELECT a.id, a.sentence_id, a.answer, a.score, a.feedback, a.created_at, a.right_answer FROM write_attempts a "
                "JOIN write_sentences s ON s.id = a.sentence_id WHERE s.session_id = ? ORDER BY a.id",
                (session_id,),
            ).fetchall()
        attempts: dict[int, list[Attempt]] = {}
        for row in attempt_rows:
            attempts.setdefault(row[1], []).append(Attempt(*row))
        sentences = tuple(
            PracticeSentence(*row[:4], tuple(attempts.get(row[0], [])), status=row[4], model=row[5]) for row in sentence_rows
        )
        return Conversation(session.id, session.grammar, session.created_at, sentences)

    def latest_session_id(self) -> int | None:
        with closing(self._connect()) as conn:
            row = conn.execute("SELECT MAX(id) FROM write_sessions").fetchone()
        return row[0]
