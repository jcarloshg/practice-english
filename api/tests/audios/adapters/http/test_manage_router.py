from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.audios.adapters.file_system_audio_folder import FileSystemAudioFolder
from src.audios.adapters.http.manage_router import create_manage_router
from src.audios.adapters.sqlite_audio_repository import SqliteAudioRepository
from src.audios.application.create_audio import CreateAudio
from src.audios.application.delete_audio import DeleteAudio
from src.audios.application.update_audio import UpdateAudio


def make_client(tmp_path):
    repo = SqliteAudioRepository(tmp_path / "db.sqlite")
    folder = FileSystemAudioFolder(tmp_path / "audios")
    app = FastAPI()
    app.include_router(create_manage_router(CreateAudio(repo, folder), UpdateAudio(repo, folder), DeleteAudio(repo, folder)))
    return TestClient(app)


def create(client, title="Two", name="t.mp3"):
    return client.post("/audios", data={"title": title, "script": "hi"}, files={"file": (name, b"abc")})


def test_create_returns_201_and_the_audio(tmp_path):
    response = create(make_client(tmp_path))

    assert response.status_code == 201
    body = response.json()
    assert (body["id"], body["name"], body["relative_path"], body["script"]) == (1, "Two", "Two.mp3", "hi")
    assert body["created_at"] and body["updated_at"]
    assert (tmp_path / "audios" / "Two.txt").read_text() == "hi"


def test_create_maps_errors(tmp_path):
    client = make_client(tmp_path)
    create(client)

    assert create(client).status_code == 409
    assert create(client, "Bad", "t.exe").status_code == 422
    assert create(client, "../x").status_code == 422


def test_patch_updates_script_and_file(tmp_path):
    client = make_client(tmp_path)
    create(client)

    script = client.patch("/audios/1", data={"script": "new"})
    swapped = client.patch("/audios/1", files={"file": ("n.wav", b"zzz")})

    assert script.json()["script"] == "new"
    assert swapped.json()["relative_path"] == "Two.wav" and swapped.json()["script"] == "new"
    assert (tmp_path / "audios" / "Two.wav").read_bytes() == b"zzz"


def test_patch_and_delete_unknown_id_return_404(tmp_path):
    client = make_client(tmp_path)

    assert client.patch("/audios/9", data={"script": "x"}).status_code == 404
    assert client.delete("/audios/9").status_code == 404


def test_delete_returns_204_and_removes_files(tmp_path):
    client = make_client(tmp_path)
    create(client)

    response = client.delete("/audios/1")

    assert response.status_code == 204
    assert list((tmp_path / "audios").iterdir()) == []
