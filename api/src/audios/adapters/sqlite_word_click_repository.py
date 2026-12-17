import sqlite3
from contextlib import closing
from pathlib import Path

from ..domain.word import Word

_SCHEMA = """
CREATE TABLE IF NOT EXISTS word_clicks (
    audio_id INTEGER NOT NULL,
    word TEXT NOT NULL,
    clicks INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (audio_id, word)
)
"""


class SqliteWordClickRepository:
    def __init__(self, db_path: Path) -> None:
        self._db_path = db_path
        with closing(sqlite3.connect(self._db_path)) as conn, conn:
            conn.execute(_SCHEMA)

    def increment(self, audio_id: int, word: Word) -> int:
        with closing(sqlite3.connect(self._db_path)) as conn, conn:
            row = conn.execute(
                "INSERT INTO word_clicks (audio_id, word, clicks) VALUES (?, ?, 1) "
                "ON CONFLICT (audio_id, word) DO UPDATE SET clicks = clicks + 1 RETURNING clicks",
                (audio_id, word.value),
            ).fetchone()
            return row[0]

    def counts(self, audio_id: int) -> dict[str, int]:
        with closing(sqlite3.connect(self._db_path)) as conn:
            rows = conn.execute(
                "SELECT word, clicks FROM word_clicks WHERE audio_id = ? ORDER BY word", (audio_id,)
            ).fetchall()
        return dict(rows)

    def top(self, limit: int) -> list[tuple[str, int]]:
        with closing(sqlite3.connect(self._db_path)) as conn:
            rows = conn.execute(
                "SELECT word, SUM(clicks) AS total FROM word_clicks GROUP BY word "
                "ORDER BY total DESC, word ASC LIMIT ?",
                (limit,),
            ).fetchall()
        return [(word, total) for word, total in rows]
