from src.audios.domain.audio import Audio
from src.audios.domain.relative_path import RelativePath


def test_defaults_script_to_empty():
    audio = Audio(id=1, name="a", relative_path=RelativePath("a.mp3"))

    assert audio.script == ""
