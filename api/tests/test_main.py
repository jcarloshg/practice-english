from fastapi.testclient import TestClient

from src.config import Config
from src.main import create_app


def make_client(tmp_path):
    audios = tmp_path / "audios"
    audios.mkdir()
    (audios / "a.mp3").write_bytes(b"x")
    (audios / "a.txt").write_text("script a")
    (audios / "b.wav").write_bytes(b"x")
    return TestClient(create_app(Config(audios, tmp_path / "t.db")))


def test_startup_sync_exposes_audios_with_relative_paths_and_scripts(tmp_path):
    response = make_client(tmp_path).get("/audios")

    assert [(a["relative_path"], a["script"]) for a in response.json()] == [
        ("a.mp3", "script a"),
        ("b.wav", ""),
    ]


def test_allows_cors_for_the_frontend_dev_origin(tmp_path):
    response = make_client(tmp_path).options(
        "/audios",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET"},
    )

    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_serves_the_file_of_a_synced_audio(tmp_path):
    response = make_client(tmp_path).get("/audios/1/file")

    assert (response.status_code, response.content) == (200, b"x")
