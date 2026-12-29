"""Read words.csv and print its rows."""

from pathlib import Path

import pandas as pd

from request_to_model import translate_to_english

WORDS_FILE = Path(__file__).resolve().parent / "words.csv"


def read_words(path: Path = WORDS_FILE) -> pd.DataFrame:
    return pd.read_csv(path, encoding="utf-8")


if __name__ == "__main__":

    # ─────────────────────────────────────
    # Extract
    # ─────────────────────────────────────

    words = read_words()
    print("Headers:", ", ".join(words.columns))

    # ─────────────────────────────────────
    # Transform
    # ─────────────────────────────────────

    # ─────────────────────────────────────
    # Load
    # ─────────────────────────────────────

    print(words.describe())
    for example_spanish in words["example_spanish"]:
        example_english = translate_to_english(example_spanish)
        print(example_spanish, example_english)
    # print(words["word"], words["example_spanish"])
    # for row in words.itertuples(index=False):
    #     print(f"{row.word} ({row.category}): {row.example}")
    # print(f"{len(words)} rows read")
