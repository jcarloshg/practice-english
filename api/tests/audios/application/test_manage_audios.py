import pytest

from src.audios.application.create_audio import CreateAudio
from src.audios.application.delete_audio import DeleteAudio
from src.audios.application.update_audio import UpdateAudio
from src.audios.domain.errors import AudioAlreadyExists, AudioNotFound
from src.audios.domain.relative_path import RelativePath
from tests.audios.fakes import FakeAudioFolder, InMemoryAudioRepository


def setup():
    repo, folder = InMemoryAudioRepository(), FakeAudioFolder()
    repo.add("one", RelativePath("one.mp3"), "old script")
    return repo, folder


def test_create_saves_file_script_and_row():
    repo, folder = setup()

    audio = CreateAudio(repo, folder).execute(" Two ", ".m4a", b"abc", " hello ")

    assert (audio.name, audio.relative_path.value, audio.script) == ("Two", "Two.m4a", "hello")
    assert folder.files == {"Two.m4a": b"abc"} and folder.scripts == {"Two.m4a": "hello"}


def test_create_rejects_a_duplicate_title():
    repo, folder = setup()
    use_case = CreateAudio(repo, folder)
    use_case.execute("Two", ".mp3", b"a")

    with pytest.raises(AudioAlreadyExists):
        use_case.execute("Two", ".mp3", b"b")


def test_update_script_only_keeps_the_file():
    repo, folder = setup()

    audio = UpdateAudio(repo, folder).execute(1, script=" new ")

    assert audio.script == "new" and audio.relative_path.value == "one.mp3"
    assert folder.scripts == {"one.mp3": "new"} and not hasattr(folder, "files")


def test_update_file_keeps_id_and_script_and_follows_the_new_extension():
    repo, folder = setup()

    audio = UpdateAudio(repo, folder).execute(1, filename="x.wav", content=b"new")

    assert (audio.id, audio.relative_path.value, audio.script) == (1, "one.wav", "old script")
    assert folder.files == {"one.wav": b"new"}


def test_update_unknown_audio_raises():
    repo, folder = setup()

    with pytest.raises(AudioNotFound):
        UpdateAudio(repo, folder).execute(9, script="x")


def test_delete_removes_files_and_row():
    repo, folder = setup()

    DeleteAudio(repo, folder).execute(1)

    assert folder.deleted == ["one.mp3"] and repo.get(1) is None


def test_delete_unknown_audio_raises():
    repo, folder = setup()

    with pytest.raises(AudioNotFound):
        DeleteAudio(repo, folder).execute(9)
