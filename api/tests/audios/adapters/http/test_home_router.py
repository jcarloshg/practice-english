from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.audios.adapters.http.home_router import create_top_words_router
from src.audios.application.get_top_words import GetTopWords
from src.audios.application.list_audios_by_word import ListAudiosByWord
from src.audios.domain.relative_path import RelativePath
from tests.audios.fakes import InMemoryAudioRepository


class FakeClicks:
    def top(self, limit):
        return [("hello", 4), ("stop", 2)][:limit]


def make_client():
    repo = InMemoryAudioRepository()
    repo.add("one", RelativePath("one.mp3"), "Hello world")
    repo.add("two", RelativePath("two.mp3"), "Stop")
    app = FastAPI()
    app.include_router(create_top_words_router(GetTopWords(FakeClicks()), ListAudiosByWord(repo)))
    return TestClient(app)


def test_returns_the_top_words():
    response = make_client().get("/words/top")
    assert response.json() == [{"word": "hello", "clicks": 4}, {"word": "stop", "clicks": 2}]


def test_accepts_a_limit_and_rejects_values_out_of_range():
    client = make_client()
    assert len(client.get("/words/top?limit=1").json()) == 1
    assert client.get("/words/top?limit=0").status_code == 422
    assert client.get("/words/top?limit=51").status_code == 422


def test_lists_audios_that_contain_the_word():
    response = make_client().get("/words/hello/audios")
    assert [a["name"] for a in response.json()] == ["one"]


def test_returns_422_for_an_invalid_word():
    assert make_client().get("/words/a$b/audios").status_code == 422
