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
    repo.mark_passed(first.id)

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


def test_new_database_has_pending_status_and_the_model_of_each_sentence(db):
    repo = SqlitePracticeRepository(db)
    session = repo.add_session(Grammar("past"))
    saved = repo.add_sentence(session.id, SentenceText("Hola"), "llama3.2:3b")
    plain = repo.add_sentence(session.id, SentenceText("Adiós"))

    assert (repo.get_sentence(saved.id).status, repo.get_sentence(saved.id).model) == ("pending", "llama3.2:3b")
    assert repo.get_sentence(plain.id).model is None


def test_old_database_gets_both_columns_and_a_backfilled_status_without_losing_rows(tmp_path):
    import sqlite3

    path = tmp_path / "old.db"
    conn = sqlite3.connect(path)
    conn.executescript(
        """
        CREATE TABLE write_sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, grammar TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE write_sentences (id INTEGER PRIMARY KEY AUTOINCREMENT, session_id INTEGER NOT NULL, text TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE write_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, sentence_id INTEGER NOT NULL, answer TEXT NOT NULL,
            score INTEGER NOT NULL, feedback TEXT NOT NULL, created_at TEXT NOT NULL);
        INSERT INTO write_sessions VALUES (1, 'past', 't');
        INSERT INTO write_sentences VALUES (1, 1, 'A', 't'), (2, 1, 'B', 't'), (3, 1, 'C', 't');
        INSERT INTO write_attempts VALUES (1, 1, 'x', 95, 'f', 't'), (2, 2, 'x', 40, 'f', 't'), (3, 2, 'y', 89, 'f', 't');
        """
    )
    conn.commit()
    conn.close()

    repo = SqlitePracticeRepository(path)
    SqlitePracticeRepository(path)  # starting twice must not fail

    rows = {r.text: r for r in repo.list_sentences(10)}
    assert {k: v.status for k, v in rows.items()} == {"A": "passed", "B": "pending", "C": "pending"}
    assert all(r.model is None for r in rows.values())
    assert rows["B"].best_score == 89 and rows["B"].attempts_count == 2


def test_list_sentences_returns_grammar_best_score_count_and_respects_the_limit(db):
    repo = SqlitePracticeRepository(db)
    session = repo.add_session(Grammar("future"))
    first = repo.add_sentence(session.id, SentenceText("Uno"), "m")
    repo.add_sentence(session.id, SentenceText("Dos"), "m")
    repo.add_attempt(first.id, Answer("a"), Score(30), Feedback("f"))
    repo.add_attempt(first.id, Answer("b"), Score(70), Feedback("f"))

    rows = repo.list_sentences(10)

    assert [r.text for r in rows] == ["Dos", "Uno"]
    assert (rows[1].grammar, rows[1].best_score, rows[1].attempts_count, rows[1].model) == ("future", 70, 2, "m")
    assert rows[0].best_score is None and rows[0].attempts_count == 0
    assert len(repo.list_sentences(1)) == 1


def test_an_attempt_keeps_its_right_answer_and_one_without_it_reads_as_none(db):
    from src.writing.domain.values import RightAnswer

    repo = SqlitePracticeRepository(db)
    session = repo.add_session(Grammar("past"))
    sentence = repo.add_sentence(session.id, SentenceText("Fui"))
    repo.add_attempt(sentence.id, Answer("I went"), Score(95), Feedback("f"), RightAnswer("I went."))
    repo.add_attempt(sentence.id, Answer("I go"), Score(10), Feedback("f"))

    attempts = SqlitePracticeRepository(db).conversation(session.id).sentences[0].attempts

    assert [a.right_answer for a in attempts] == ["I went.", None]


def test_an_f14_database_gets_the_right_answer_column_and_keeps_its_attempts(tmp_path):
    import sqlite3

    path = tmp_path / "f14.db"
    conn = sqlite3.connect(path)
    conn.executescript(
        """
        CREATE TABLE write_sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, grammar TEXT NOT NULL, created_at TEXT NOT NULL);
        CREATE TABLE write_sentences (id INTEGER PRIMARY KEY AUTOINCREMENT, session_id INTEGER NOT NULL, text TEXT NOT NULL,
            created_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', model TEXT);
        CREATE TABLE write_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, sentence_id INTEGER NOT NULL, answer TEXT NOT NULL,
            score INTEGER NOT NULL, feedback TEXT NOT NULL, created_at TEXT NOT NULL);
        INSERT INTO write_sessions VALUES (1, 'past', 't');
        INSERT INTO write_sentences VALUES (1, 1, 'A', 't', 'pending', NULL);
        INSERT INTO write_attempts VALUES (1, 1, 'x', 40, 'f', 't');
        """
    )
    conn.commit()
    conn.close()

    repo = SqlitePracticeRepository(path)
    SqlitePracticeRepository(path)  # starting twice must not fail

    attempt = repo.conversation(1).sentences[0].attempts[0]
    assert (attempt.answer, attempt.score, attempt.right_answer) == ("x", 40, None)


def test_right_answers_are_distinct_non_null_and_only_of_that_sentence(db):
    from src.writing.domain.values import RightAnswer

    repo = SqlitePracticeRepository(db)
    session = repo.add_session(Grammar("past"))
    one = repo.add_sentence(session.id, SentenceText("Fui"))
    other = repo.add_sentence(session.id, SentenceText("Fuimos"))
    repo.add_attempt(one.id, Answer("a"), Score(10), Feedback("f"), RightAnswer("I went."))
    repo.add_attempt(one.id, Answer("b"), Score(10), Feedback("f"))
    repo.add_attempt(one.id, Answer("c"), Score(10), Feedback("f"), RightAnswer("I went."))
    repo.add_attempt(one.id, Answer("d"), Score(10), Feedback("f"), RightAnswer("I did go."))
    repo.add_attempt(other.id, Answer("e"), Score(10), Feedback("f"), RightAnswer("We went."))

    assert repo.right_answers(one.id) == ["I did go.", "I went."]
    assert repo.right_answers(other.id) == ["We went."]
