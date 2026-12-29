from ..domain.translation_score import TranslationScore
from ..ports.score_source import ScoreSource


class ListTranslationScores:
    def __init__(self, source: ScoreSource) -> None:
        self._source = source

    def execute(self) -> list[TranslationScore]:
        return self._source.read()
