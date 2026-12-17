from dataclasses import dataclass

from ..domain.errors import AudioNotFound, WordNotInScript
from ..domain.word import Word, words_in
from ..ports.audio_repository import AudioRepository
from ..ports.word_click_repository import WordClickRepository


@dataclass(frozen=True)
class WordClicks:
    audio_id: int
    word: str
    clicks: int


class RegisterWordClick:
    def __init__(self, audios: AudioRepository, clicks: WordClickRepository) -> None:
        self._audios = audios
        self._clicks = clicks

    def execute(self, audio_id: int, raw_word: str) -> WordClicks:
        word = Word(raw_word)  # raises InvalidWord
        audio = self._audios.get(audio_id)
        if audio is None:
            raise AudioNotFound(audio_id)
        if word.value not in words_in(audio.script):
            raise WordNotInScript(word.value)
        return WordClicks(audio_id, word.value, self._clicks.increment(audio_id, word))
