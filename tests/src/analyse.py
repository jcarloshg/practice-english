"""Show a terminal dashboard with the median and standard deviation of the model's translations."""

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


def show_stats(heading: str, stats: pd.DataFrame) -> None:
    """Print one row per group: a bar for the median, then median and std dev."""
    title(heading)
    print(f"{'':<{18 + BAR_WIDTH + 1}} {'median':>6} {'std':>6}")
    for row in stats.itertuples():
        print(f"{row.Index:<18} {bar(row.median)} {row.median:6.2f} {row.std:6.2f}")


def show_dashboard(data: pd.DataFrame) -> None:
    # Every value below is calculated from the "similarity" column.
    # "std" is the sample standard deviation: how far scores spread from their mean.
    scores = data["similarity"]
    print("═" * WIDTH)
    print("◆ TRANSLATION DASHBOARD ◆".center(WIDTH))
    print("═" * WIDTH)
    
    # Total: number of rows that have a similarity score.
    print(f"Total sentences: {len(data)}")
    
    # Overall: scores.median() and scores.std() over all sentences.
    overall = pd.DataFrame({"median": scores.median(), "std": scores.std()}, index=["all sentences"])
    show_stats("★ OVERALL", overall)
    
    # By level: rows grouped by "category", then median and std of each group.
    by_level = data.groupby("category")["similarity"].agg(["median", "std"])
    show_stats("▲ BY LEVEL", by_level.reindex(LEVELS).dropna().rename(lambda level: f"{LEVEL_ICONS[level]} {level}"))
    
    # By type and by word: rows grouped by "type_02" or "word", then median and std
    # of each group, sorted by median from highest to lowest.
    for heading, column in (("■ BY TYPE", "type_02"), ("✎ BY WORD", "word")):
        stats = data.groupby(column)["similarity"].agg(["median", "std"])
        show_stats(heading, stats.sort_values("median", ascending=False))


if __name__ == "__main__":
    try:
        words = pd.read_csv(CSV_FILE)
    except (FileNotFoundError, pd.errors.EmptyDataError) as error:
        sys.exit(f"Could not read {CSV_FILE}: {error}")
    if "similarity" not in words or words["similarity"].isna().all():
        sys.exit(f"{CSV_FILE} has no similarity scores yet.")
    show_dashboard(words.dropna(subset=["similarity"]))
