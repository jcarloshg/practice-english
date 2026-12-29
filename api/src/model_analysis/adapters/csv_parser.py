import csv
import io
import math

from ..domain.statistics import TranslationScore

COLUMNS = ("word", "type_02", "category", "similarity")


class InvalidCsv(Exception):
    """The message is shown to the learner."""


def parse_scores(content: bytes) -> list[TranslationScore]:
    try:
        text = content.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(text, newline=""))
        missing = [c for c in COLUMNS if c not in (reader.fieldnames or [])]
        if missing:
            raise InvalidCsv(f"The file needs these columns: {', '.join(missing)}.")
        scores = []
        for row in reader:
            value = (row["similarity"] or "").strip()
            # Rows without a score have not been translated yet.
            if not value:
                continue
            similarity = float(value)
            if not math.isfinite(similarity):
                raise ValueError(value)
            scores.append(TranslationScore(row["word"] or "", row["type_02"] or "", row["category"] or "", similarity))
        return scores
    except (UnicodeDecodeError, csv.Error):
        raise InvalidCsv("The file is not a UTF-8 CSV file.")
    except ValueError:
        raise InvalidCsv('Every value in the "similarity" column must be a number.')
