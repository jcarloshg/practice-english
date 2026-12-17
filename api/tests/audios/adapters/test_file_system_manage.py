import pytest

from src.audios.adapters.file_system_audio_folder import FileSystemAudioFolder
from src.audios.domain.errors import AudioAlreadyExists, InvalidRelativePath, UnsupportedAudioFile
from src.audios.domain.relative_path import RelativePath


def test_save_writes_the_file(tmp_path):
    path = FileSystemAudioFolder(tmp_path).save("a.mp3", b"x")

    assert path.value == "a.mp3" and (tmp_path / "a.mp3").read_bytes() == b"x"


def test_save_refuses_duplicates_bad_extensions_and_traversal(tmp_path):
    folder = FileSystemAudioFolder(tmp_path)
    folder.save("a.mp3", b"x")

    with pytest.raises(AudioAlreadyExists):
        folder.save("a.mp3", b"y")
    with pytest.raises(UnsupportedAudioFile):
        folder.save("a.exe", b"y")
    with pytest.raises(InvalidRelativePath):
        folder.save("../a.mp3", b"y")


def test_replace_swaps_the_file_and_extension(tmp_path):
    folder = FileSystemAudioFolder(tmp_path)
    folder.save("a.mp3", b"old")

    path = folder.replace(RelativePath("a.mp3"), "z.wav", b"new")

    assert path.value == "a.wav" and not (tmp_path / "a.mp3").exists()
    assert (tmp_path / "a.wav").read_bytes() == b"new"


def test_script_round_trips_through_scan_and_delete_removes_both_files(tmp_path):
    folder = FileSystemAudioFolder(tmp_path)
    path = folder.save("a.mp3", b"x")
    folder.write_script(path, "hello")

    assert folder.scan()[0].script == "hello"
    folder.delete(path)
    assert list(tmp_path.iterdir()) == []
