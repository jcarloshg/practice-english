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
