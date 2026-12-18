import sqlite3

import pytest

from src.audios.adapters.sqlite_audio_repository import SqliteAudioRepository
from src.audios.domain.relative_path import RelativePath


@pytest.fixture
def repo(tmp_path):
    return SqliteAudioRepository(tmp_path / "t.db")


def test_persists_audio_with_script(repo):
    repo.add("a", RelativePath("a.mp3"), "hello")

    audio = repo.list()[0]

    assert (audio.name, audio.relative_path.value, audio.script) == ("a", "a.mp3", "hello")


def test_stores_hostile_text_literally(repo):
    hostile = "x'; DROP TABLE audios;--"
    repo.add(hostile, RelativePath("x.mp3"), hostile)

    assert repo.list()[0].name == hostile


def test_rejects_duplicate_path(repo):
    repo.add("a", RelativePath("a.mp3"), "")

    with pytest.raises(sqlite3.IntegrityError):
        repo.add("a2", RelativePath("a.mp3"), "")


def test_removes_by_path(repo):
    repo.add("a", RelativePath("a.mp3"), "")

    repo.remove(RelativePath("a.mp3"))

    assert repo.paths() == set()


def test_get_returns_none_when_missing(repo):
    assert repo.get(1) is None


def test_update_and_delete_by_id(tmp_path):
    repo = SqliteAudioRepository(tmp_path / "db.sqlite")
    audio = repo.add("a", RelativePath("a.mp3"), "old")

    updated = repo.update(audio.id, RelativePath("a.wav"), "new")
    repo.delete(audio.id)

    assert (updated.relative_path.value, updated.script) == ("a.wav", "new")
    assert repo.get(audio.id) is None


def test_add_stamps_created_and_updated(repo):
    audio = repo.add("a", RelativePath("a.mp3"), "")

    assert audio.created_at and audio.created_at == audio.updated_at
    assert repo.get(audio.id).created_at == audio.created_at


def test_update_changes_only_updated_at(repo):
    audio = repo.add("a", RelativePath("a.mp3"), "")

    updated = repo.update(audio.id, RelativePath("a.mp3"), "new script")

    assert updated.created_at == audio.created_at
    assert updated.updated_at >= audio.updated_at


def test_migrates_old_database_keeping_rows(tmp_path):
    db = tmp_path / "old.db"
    with sqlite3.connect(db) as conn:
        conn.execute(
            "CREATE TABLE audios (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, "
            "relative_path TEXT NOT NULL UNIQUE, script TEXT NOT NULL DEFAULT '')"
        )
        conn.execute("INSERT INTO audios (name, relative_path, script) VALUES ('old', 'old.mp3', 'hi')")
    conn.close()

    SqliteAudioRepository(db)  # twice: the migration is idempotent
    audio = SqliteAudioRepository(db).list()[0]

    assert (audio.name, audio.created_at, audio.updated_at) == ("old", None, None)
