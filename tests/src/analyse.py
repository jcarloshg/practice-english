"""Show a terminal dashboard with the median similarity of the model's translations."""

import sys
from pathlib import Path

import pandas as pd

CSV_FILE = Path(__file__).resolve().parent / "words.csv"
WIDTH = 64
BAR_WIDTH = 30
LEVELS = ["easy", "medium", "hard"]
LEVEL_ICONS = {"easy": "●○○", "medium": "●●○", "hard": "●●●"}


def bar(value: float) -> str:
    """Draw a score from 0 to 100 as a text bar."""
    filled = round(value / 100 * BAR_WIDTH)
    return "█" * filled + "░" * (BAR_WIDTH - filled)


def title(text: str) -> None:
    print(f"\n{text}\n{'─' * WIDTH}")


def show_medians(heading: str, medians: pd.Series) -> None:
    title(heading)
    for name, value in medians.items():
        print(f"{name:<18} {bar(value)} {value:6.2f}")


def show_dashboard(data: pd.DataFrame) -> None:
    scores = data["similarity"]
    print("═" * WIDTH)
    print("◆ TRANSLATION DASHBOARD ◆".center(WIDTH))
    print("═" * WIDTH)
    print(f"Total sentences: {len(data)}")
    show_medians("★ MEDIAN", pd.Series({"all sentences": scores.median()}))
    by_level = data.groupby("category")["similarity"].median()
    show_medians("▲ MEDIAN BY LEVEL", by_level.reindex(LEVELS).dropna().rename(lambda level: f"{LEVEL_ICONS[level]} {level}"))
    for heading, column in (("■ MEDIAN BY TYPE", "type_02"), ("✎ MEDIAN BY WORD", "word")):
        medians = data.groupby(column)["similarity"].median()
        show_medians(heading, medians.sort_values(ascending=False))


if __name__ == "__main__":
    try:
        words = pd.read_csv(CSV_FILE)
    except (FileNotFoundError, pd.errors.EmptyDataError) as error:
        sys.exit(f"Could not read {CSV_FILE}: {error}")
    if "similarity" not in words or words["similarity"].isna().all():
        sys.exit(f"{CSV_FILE} has no similarity scores yet.")
    show_dashboard(words.dropna(subset=["similarity"]))
