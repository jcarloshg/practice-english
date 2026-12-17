from ..domain.errors import AudioNotFound
from ..ports.audio_repository import AudioRepository
from ..ports.word_click_repository import WordClickRepository


class ListWordClicks:
    def __init__(self, audios: AudioRepository, clicks: WordClickRepository) -> None:
        self._audios = audios
        self._clicks = clicks

    def execute(self, audio_id: int) -> dict[str, int]:
        if self._audios.get(audio_id) is None:
            raise AudioNotFound(audio_id)
        return self._clicks.counts(audio_id)
