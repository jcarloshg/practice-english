from typing import Protocol

from ..domain.translation_score import TranslationScore


class ScoreSource(Protocol):
    def read(self) -> list[TranslationScore]: ...
