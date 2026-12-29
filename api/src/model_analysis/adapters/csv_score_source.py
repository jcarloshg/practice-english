import csv
from pathlib import Path

from ..domain.translation_score import TranslationScore


class CsvScoreSource:
    """Reads the file written by tests/src/main.py on every call, so a new run shows at once."""

    def __init__(self, path: Path) -> None:
        self._path = path

    def read(self) -> list[TranslationScore]:
        try:
            with self._path.open(encoding="utf-8", newline="") as file:
                rows = list(csv.DictReader(file))
        except FileNotFoundError:
            return []
        # Rows without a score have not been translated yet.
        return [
            TranslationScore(row["word"], row["type_02"], row["category"], float(row["similarity"]))
            for row in rows
            if row.get("similarity")
        ]
