from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.audios.adapters.http.router import create_router
from src.audios.application.get_audio import GetAudio
from src.audios.application.list_audios import ListAudios
from src.audios.domain.relative_path import RelativePath
from tests.audios.fakes import InMemoryAudioRepository


def make_client():
    repo = InMemoryAudioRepository()
    repo.add("a", RelativePath("a.mp3"), "hi")
    app = FastAPI()
    app.include_router(create_router(ListAudios(repo), GetAudio(repo)))
    return TestClient(app)


def test_lists_audios():
    response = make_client().get("/audios")

    assert response.status_code == 200
    assert response.json() == [{"id": 1, "name": "a", "relative_path": "a.mp3", "script": "hi"}]


def test_returns_404_for_unknown_id():
    response = make_client().get("/audios/99")

    assert (response.status_code, response.json()) == (404, {"detail": "Audio not found"})


def test_returns_422_for_non_integer_id():
    assert make_client().get("/audios/abc").status_code == 422
