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


def test_counts_word_clicks_ignoring_case_and_persists_them(tmp_path):
    client = make_client(tmp_path)  # audio 1 script: "script a"

    first = client.post("/audios/1/words/SCRIPT/clicks")
    second = client.post("/audios/1/words/script/clicks")

    assert first.json() == {"audio_id": 1, "word": "script", "clicks": 1}
    assert second.json()["clicks"] == 2
    assert client.get("/audios/1/words").json() == {"script": 2}


def test_rejects_unknown_audio_word_not_in_script_and_invalid_word(tmp_path):
    client = make_client(tmp_path)

    assert client.post("/audios/99/words/script/clicks").status_code == 404
    assert client.post("/audios/1/words/banana/clicks").status_code == 404
    assert client.post("/audios/1/words/%24%24/clicks").status_code == 422
    assert client.get("/audios/99/words").status_code == 404


def test_cors_allows_post(tmp_path):
    response = make_client(tmp_path).options(
        "/audios/1/words/script/clicks",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"},
    )

    assert response.status_code == 200
