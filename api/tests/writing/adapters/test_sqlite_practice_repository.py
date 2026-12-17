import sqlite3
from contextlib import closing

import pytest

from src.audios.adapters.sqlite_audio_repository import SqliteAudioRepository
from src.writing.adapters.sqlite_practice_repository import SqlitePracticeRepository
from src.writing.domain.values import Answer, Feedback, Grammar, Score, SentenceText


@pytest.fixture
def db(tmp_path):
    return tmp_path / "test.db"


def test_repository_round_trip_keeps_order(db):
    repo = SqlitePracticeRepository(db)
    session = repo.add_session(Grammar("present perfect"))
    first = repo.add_sentence(session.id, SentenceText("Uno"))
    repo.add_sentence(session.id, SentenceText("Dos"))
    repo.add_attempt(first.id, Answer("a1"), Score(40), Feedback("f1"))
    repo.add_attempt(first.id, Answer("a2"), Score(91), Feedback("f2"))

    conversation = SqlitePracticeRepository(db).conversation(session.id)

    assert conversation.grammar == "present perfect"
    assert [s.text for s in conversation.sentences] == ["Uno", "Dos"]
    assert [(a.answer, a.score, a.feedback) for a in conversation.sentences[0].attempts] == [("a1", 40, "f1"), ("a2", 91, "f2")]
    assert conversation.sentences[0].passed is True and conversation.sentences[1].attempts == ()


def test_repository_gets_a_sentence_and_returns_none_for_unknown_ids(db):
    repo = SqlitePracticeRepository(db)
    session = repo.add_session(Grammar("future"))
    sentence = repo.add_sentence(session.id, SentenceText("Hola"))

    assert repo.get_sentence(sentence.id).session_id == session.id
    assert repo.get_sentence(99) is None and repo.get_session(99) is None and repo.conversation(99) is None


def test_score_check_and_cascade_delete(db):
    repo = SqlitePracticeRepository(db)
    session = repo.add_session(Grammar("future"))
    sentence = repo.add_sentence(session.id, SentenceText("Hola"))
    repo.add_attempt(sentence.id, Answer("a"), Score(50), Feedback("f"))

    with closing(repo._connect()) as conn, conn:
        with pytest.raises(sqlite3.IntegrityError):
            conn.execute("INSERT INTO write_attempts (sentence_id, answer, score, feedback, created_at) VALUES (?, 'a', 101, 'f', 't')", (sentence.id,))
    with closing(repo._connect()) as conn, conn:
        conn.execute("DELETE FROM write_sessions WHERE id = ?", (session.id,))
    with closing(repo._connect()) as conn:
        assert conn.execute("SELECT COUNT(*) FROM write_sentences").fetchone()[0] == 0
        assert conn.execute("SELECT COUNT(*) FROM write_attempts").fetchone()[0] == 0


def test_tables_are_created_next_to_the_audio_tables(db):
    SqliteAudioRepository(db)

    SqlitePracticeRepository(db)

    with closing(sqlite3.connect(db)) as conn:
        names = {row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}
    assert {"write_sessions", "write_sentences", "write_attempts"} <= names and "audios" in names


def test_latest_session_id_is_the_newest_or_none(db):
    repo = SqlitePracticeRepository(db)
    assert repo.latest_session_id() is None

    repo.add_session(Grammar("a"))
    newest = repo.add_session(Grammar("b"))

    assert repo.latest_session_id() == newest.id
