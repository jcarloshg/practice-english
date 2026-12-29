"""Read words.csv and translate its Spanish examples to English."""

import sys
from pathlib import Path

import pandas as pd
from loguru import logger
from tqdm import tqdm

from similarity import similarity
from request_to_model import translate_to_english

WORDS_FILE = Path(__file__).resolve().parent / "words.csv"

# kind | file:line | value
LOG_FORMAT = (
    "<level>{level: <8}</level> | <cyan>{file}:{line}</cyan> | "
    "<level>{message}</level>"
)
logger.remove()
# Writing through tqdm keeps log lines from breaking the progress bar.
logger.add(
    lambda message: tqdm.write(message, file=sys.stderr, end=""),
    format=LOG_FORMAT,
    colorize=True,
)


def read_words(path: Path = WORDS_FILE) -> pd.DataFrame:
    return pd.read_csv(path, encoding="utf-8")


if __name__ == "__main__":

    # ─────────────────────────────────────
    # Extract
    # ─────────────────────────────────────

    words = read_words()
    logger.info("Headers: {}", ", ".join(words.columns))
    logger.info("{} rows read", len(words))
    if words.empty:
        logger.warning("No rows in {}", WORDS_FILE)

    # ─────────────────────────────────────
    # Transform
    # ─────────────────────────────────────

    words["ex_eng_model"] = pd.Series(dtype="string")
    words["similarity"] = pd.Series(dtype="float")
    rows = words["example_spanish"].items()
    for index, example_spanish in tqdm(rows, total=len(words), desc="Translating"):
        try:
            example_english = translate_to_english(example_spanish)
        except Exception as error:
            logger.error("{}: {}", type(error).__name__, error)
            break
        words.at[index, "ex_eng_model"] = example_english
        score = similarity(words.at[index, "example"], example_english)
        words.at[index, "similarity"] = score

    # ─────────────────────────────────────
    # Load
    # ─────────────────────────────────────

    # Replace the file only when every row was translated.
    if words["ex_eng_model"].notna().all():
        words.to_csv(WORDS_FILE, index=False, encoding="utf-8")
        logger.success("Saved {}", WORDS_FILE)
    else:
        logger.warning(
            "Translation incomplete, {} not replaced", WORDS_FILE.name)
