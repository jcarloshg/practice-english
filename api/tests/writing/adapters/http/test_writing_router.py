import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.config import Config
from src.main import create_app
from src.writing.adapters.http.writing_router import create_writing_router
from src.writing.application.get_conversation import GetConversation
from src.writing.application.get_latest_conversation import GetLatestConversation
from src.writing.application.list_sentences import ListSentences
from src.writing.application.new_sentence import NewSentence
from src.writing.application.start_practice import StartPractice
from src.writing.application.submit_attempt import SubmitAttempt
from src.writing.domain.errors import InvalidModelReply, ModelTimeout, ModelUnavailable
from src.writing.ports.writing_model import Evaluation
from tests.writing.fakes import FakeWritingModel, InMemoryPracticeRepository


def make_client(model=None):
    repo, model = InMemoryPracticeRepository(), model or FakeWritingModel()
    app = FastAPI()
    app.include_router(
        create_writing_router(
            StartPractice(repo, model), NewSentence(repo, model), SubmitAttempt(repo, model), GetConversation(repo), GetLatestConversation(repo),
            ListSentences(repo),
        )
    )
    return TestClient(app)


def test_post_sessions_returns_201_with_the_sentence():
    response = make_client(FakeWritingModel(sentences=["Hola"])).post("/write/sessions", json={"grammar": "greetings"})

    assert response.status_code == 201
    body = response.json()
    assert body["grammar"] == "greetings" and body["sentences"][0]["text"] == "Hola" and body["sentences"][0]["attempts"] == []


@pytest.mark.parametrize("grammar", ["", "   ", "x" * 201])
def test_post_sessions_rejects_empty_or_long_grammar_with_422(grammar):
    response = make_client().post("/write/sessions", json={"grammar": grammar})

    assert response.status_code == 422 and response.json()["code"] == "validation_error"


@pytest.mark.parametrize(
    "error, status, code",
    [(ModelUnavailable(), 503, "model_unavailable"), (ModelTimeout(), 504, "model_timeout"), (InvalidModelReply(), 502, "invalid_model_reply")],
)
def test_model_errors_map_to_status_code_plain_message_and_session_id(error, status, code):
    secret = "RAW MODEL TEXT"
    error.args = (secret,)
    response = make_client(FakeWritingModel(sentences=[error])).post("/write/sessions", json={"grammar": "future"})

    body = response.json()
    assert (response.status_code, body["code"], body["session_id"]) == (status, code, 1)
    assert secret not in response.text and "Traceback" not in response.text and body["message"]


def test_post_attempts_returns_score_feedback_and_passed():
    client = make_client(FakeWritingModel(evaluations=[Evaluation(95, "Perfect.")]))
    client.post("/write/sessions", json={"grammar": "future"})

    response = client.post("/write/sentences/1/attempts", json={"answer": "I will go"})

    assert response.status_code == 201
    assert (response.json()["score"], response.json()["feedback"], response.json()["passed"]) == (95, "Perfect.", True)


def test_post_attempts_validates_and_reports_unknown_sentences():
    client = make_client()
    client.post("/write/sessions", json={"grammar": "future"})

    assert client.post("/write/sentences/1/attempts", json={"answer": ""}).status_code == 422
    assert client.post("/write/sentences/99/attempts", json={"answer": "x"}).status_code == 404


def test_unknown_session_returns_404():
    client = make_client()

    assert client.get("/write/sessions/99").status_code == 404
    assert client.post("/write/sessions/99/sentences").status_code == 404


def test_new_sentence_and_get_session_return_the_full_conversation():
    client = make_client(FakeWritingModel(sentences=["Uno", "Dos"]))
    client.post("/write/sessions", json={"grammar": "future"})

    added = client.post("/write/sessions/1/sentences")
    fetched = client.get("/write/sessions/1")

    assert added.status_code == 201 and fetched.status_code == 200
    assert [s["text"] for s in fetched.json()["sentences"]] == ["Uno", "Dos"]


def test_latest_returns_the_newest_conversation_and_404_when_none():
    client = make_client()
    assert client.get("/write/sessions/latest").status_code == 404

    client.post("/write/sessions", json={"grammar": "first"})
    client.post("/write/sessions", json={"grammar": "second"})

    assert client.get("/write/sessions/latest").json()["grammar"] == "second"


def test_the_app_wires_the_writing_router_and_resumes_from_the_database(tmp_path):
    audios = tmp_path / "audios"
    audios.mkdir()
    config = Config(audios, tmp_path / "t.db")
    first = TestClient(create_app(config, writing_model=FakeWritingModel(sentences=["Hola"])))
    first.post("/write/sessions", json={"grammar": "greetings"})
    first.post("/write/sentences/1/attempts", json={"answer": "Hello"})

    resumed = TestClient(create_app(config, writing_model=FakeWritingModel())).get("/write/sessions/latest").json()

    assert resumed["grammar"] == "greetings" and resumed["sentences"][0]["attempts"][0]["answer"] == "Hello"


def test_cors_allows_post_from_the_frontend(tmp_path):
    audios = tmp_path / "audios"
    audios.mkdir()
    client = TestClient(create_app(Config(audios, tmp_path / "t.db"), writing_model=FakeWritingModel()))

    response = client.options(
        "/write/sessions", headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"}
    )

    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_get_sentences_lists_newest_first_with_status_best_score_and_model():
    client = make_client(FakeWritingModel(sentences=["Uno", "Dos"], evaluations=[Evaluation(95, "Great.")], name="llama3.2:3b"))
    session = client.post("/write/sessions", json={"grammar": "present perfect"}).json()
    client.post(f"/write/sessions/{session['id']}/sentences")
    client.post("/write/sentences/1/attempts", json={"answer": "One"})

    response = client.get("/write/sentences")

    assert response.status_code == 200
    rows = response.json()
    assert [r["text"] for r in rows] == ["Dos", "Uno"]
    assert rows[0]["status"] == "pending" and rows[0]["best_score"] is None and rows[0]["attempts_count"] == 0
    assert rows[1] == {**rows[1], "status": "passed", "best_score": 95, "attempts_count": 1, "model": "llama3.2:3b", "grammar": "present perfect"}


def test_get_sentences_is_empty_without_practice_and_rejects_a_bad_limit():
    client = make_client()

    assert client.get("/write/sentences").json() == []
    assert client.get("/write/sentences?limit=0").status_code == 422


def test_conversation_payload_includes_status_and_model():
    client = make_client(FakeWritingModel(name="qwen"))

    sentence = client.post("/write/sessions", json={"grammar": "past"}).json()["sentences"][0]

    assert sentence["status"] == "pending" and sentence["model"] == "qwen" and sentence["passed"] is False


def test_attempt_payloads_include_the_right_answer_and_the_sentence_does_not():
    client = make_client(FakeWritingModel(evaluations=[Evaluation(62, "Almost.", "I have lived here.")]))
    started = client.post("/write/sessions", json={"grammar": "present perfect"}).json()

    attempt = client.post("/write/sentences/1/attempts", json={"answer": "I live here"}).json()
    conversation = client.get(f"/write/sessions/{started['id']}").json()

    assert attempt["right_answer"] == "I have lived here."
    assert conversation["sentences"][0]["attempts"][0]["right_answer"] == "I have lived here."
    assert "right_answer" not in started["sentences"][0] and "right_answer" not in conversation["sentences"][0]


def test_a_reply_without_a_usable_right_answer_returns_502_and_saves_nothing():
    client = make_client(FakeWritingModel(evaluations=[Evaluation(62, "Almost.", "")]))
    client.post("/write/sessions", json={"grammar": "present perfect"})

    response = client.post("/write/sentences/1/attempts", json={"answer": "I live here"})

    assert response.status_code == 502 and response.json()["code"] == "invalid_model_reply"
    assert client.get("/write/sessions/1").json()["sentences"][0]["attempts"] == []
