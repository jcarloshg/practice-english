import sqlite3
from contextlib import closing
from datetime import UTC, datetime
from pathlib import Path

from ..domain.audio import Audio
from ..domain.relative_path import RelativePath

_SCHEMA = """
CREATE TABLE IF NOT EXISTS audios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    relative_path TEXT NOT NULL UNIQUE,
    script TEXT NOT NULL DEFAULT '',
    created_at TEXT,
    updated_at TEXT
)
"""


class SqliteAudioRepository:
    def __init__(self, db_path: Path) -> None:
        self._db_path = db_path
        with self._connect() as conn:
            conn.execute(_SCHEMA)
            self._add_missing_columns(conn)

    @staticmethod
    def _add_missing_columns(conn: sqlite3.Connection) -> None:
        """Databases made before f20 lack the timestamps: add them once, keeping every row (ADR-001)."""
        columns = {row[1] for row in conn.execute("PRAGMA table_info(audios)")}
        for column in ("created_at", "updated_at"):
            if column not in columns:
                conn.execute(f"ALTER TABLE audios ADD COLUMN {column} TEXT")

    @staticmethod
    def _now() -> str:
        return datetime.now(UTC).isoformat()

    def _connect(self) -> sqlite3.Connection:
        # One short-lived connection per operation keeps it safe across FastAPI threads.
        conn = sqlite3.connect(self._db_path)
        conn.row_factory = sqlite3.Row
        return conn

    @staticmethod
    def _to_audio(row: sqlite3.Row) -> Audio:
        return Audio(row["id"], row["name"], RelativePath(row["relative_path"]), row["script"],
                     row["created_at"], row["updated_at"])

    def list(self) -> list[Audio]:
        with closing(self._connect()) as conn:
            rows = conn.execute("SELECT * FROM audios ORDER BY name").fetchall()
        return [self._to_audio(r) for r in rows]

    def get(self, audio_id: int) -> Audio | None:
        with closing(self._connect()) as conn:
            row = conn.execute("SELECT * FROM audios WHERE id = ?", (audio_id,)).fetchone()
        return self._to_audio(row) if row else None

    def add(self, name: str, relative_path: RelativePath, script: str) -> Audio:
        with closing(self._connect()) as conn, conn:
            now = self._now()
            cursor = conn.execute(
                "INSERT INTO audios (name, relative_path, script, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
                (name, relative_path.value, script, now, now),
            )
            return Audio(cursor.lastrowid, name, relative_path, script, now, now)

    def remove(self, relative_path: RelativePath) -> None:
        with closing(self._connect()) as conn, conn:
            conn.execute("DELETE FROM audios WHERE relative_path = ?", (relative_path.value,))

    def paths(self) -> set[str]:
        with closing(self._connect()) as conn:
            rows = conn.execute("SELECT relative_path FROM audios").fetchall()
        return {r["relative_path"] for r in rows}

    def update(self, audio_id: int, relative_path: RelativePath, script: str) -> Audio:
        with closing(self._connect()) as conn, conn:
            conn.execute(
                "UPDATE audios SET relative_path = ?, script = ?, updated_at = ? WHERE id = ?",
                (relative_path.value, script, self._now(), audio_id),
            )
            row = conn.execute("SELECT * FROM audios WHERE id = ?", (audio_id,)).fetchone()
        return self._to_audio(row)

    def delete(self, audio_id: int) -> None:
        with closing(self._connect()) as conn, conn:
            conn.execute("DELETE FROM audios WHERE id = ?", (audio_id,))
