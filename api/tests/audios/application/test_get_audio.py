import pytest

from src.audios.application.get_audio import GetAudio
from src.audios.domain.errors import AudioNotFound
from src.audios.domain.relative_path import RelativePath
from tests.audios.fakes import InMemoryAudioRepository


def test_returns_audio_by_id():
    repo = InMemoryAudioRepository()
    audio = repo.add("a", RelativePath("a.mp3"), "hi")

    assert GetAudio(repo).execute(audio.id) == audio


def test_fails_for_unknown_id():
    with pytest.raises(AudioNotFound):
        GetAudio(InMemoryAudioRepository()).execute(99)
