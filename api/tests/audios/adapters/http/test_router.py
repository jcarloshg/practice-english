from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.audios.adapters.http.router import create_router
from src.audios.application.get_audio import GetAudio
from src.audios.application.list_audios import ListAudios
from src.audios.domain.relative_path import RelativePath
from tests.audios.fakes import InMemoryAudioRepository


def make_client(audios_dir=None):
    repo = InMemoryAudioRepository()
    repo.add("a", RelativePath("a.mp3"), "hi")
    app = FastAPI()
    app.include_router(create_router(ListAudios(repo), GetAudio(repo), audios_dir or Path('.')))
    return TestClient(app)


def test_lists_audios():
    response = make_client().get("/audios")

    assert response.status_code == 200
    assert response.json() == [{"id": 1, "name": "a", "relative_path": "a.mp3", "script": "hi", "created_at": "2026-01-01T00:00:00+00:00", "updated_at": "2026-01-01T00:00:00+00:00"}]


def test_returns_404_for_unknown_id():
    response = make_client().get("/audios/99")

    assert (response.status_code, response.json()) == (404, {"detail": "Audio not found"})


def test_returns_422_for_non_integer_id():
    assert make_client().get("/audios/abc").status_code == 422


def test_serves_the_audio_file_with_range_support(tmp_path):
    (tmp_path / "a.mp3").write_bytes(b"0123456789")
    client = make_client(tmp_path)

    full = client.get("/audios/1/file")
    part = client.get("/audios/1/file", headers={"Range": "bytes=2-4"})

    assert (full.status_code, full.content) == (200, b"0123456789")
    assert (part.status_code, part.content) == (206, b"234")


def test_file_returns_404_for_unknown_id_or_missing_file(tmp_path):
    client = make_client(tmp_path)

    assert client.get("/audios/99/file").status_code == 404
    assert client.get("/audios/1/file").status_code == 404
