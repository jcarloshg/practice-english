from ..domain.audio import Audio
from ..domain.word import Word, words_in
from ..ports.audio_repository import AudioRepository


class ListAudiosByWord:
    def __init__(self, audios: AudioRepository) -> None:
        self._audios = audios

    def execute(self, raw_word: str) -> list[Audio]:
        word = Word(raw_word)  # raises InvalidWord
        return [a for a in self._audios.list() if word.value in words_in(a.script)]
