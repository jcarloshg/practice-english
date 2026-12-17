from src.audios.adapters.file_system_audio_folder import FileSystemAudioFolder


def test_reads_audio_and_script(tmp_path):
    (tmp_path / "a.mp3").write_bytes(b"x")
    (tmp_path / "a.txt").write_text("hello\n")

    [item] = FileSystemAudioFolder(tmp_path).scan()

    assert (item.relative_path.value, item.script) == ("a.mp3", "hello")


def test_script_is_empty_when_missing(tmp_path):
    (tmp_path / "b.wav").write_bytes(b"x")

    [item] = FileSystemAudioFolder(tmp_path).scan()

    assert item.script == ""


def test_ignores_unsupported_files(tmp_path):
    (tmp_path / "notes.pdf").write_bytes(b"x")

    assert FileSystemAudioFolder(tmp_path).scan() == []


def test_keeps_subfolder_paths_relative(tmp_path):
    (tmp_path / "sub").mkdir()
    (tmp_path / "sub" / "c.ogg").write_bytes(b"x")

    [item] = FileSystemAudioFolder(tmp_path).scan()

    assert item.relative_path.value == "sub/c.ogg"


def test_returns_nothing_when_folder_missing(tmp_path):
    assert FileSystemAudioFolder(tmp_path / "nope").scan() == []
