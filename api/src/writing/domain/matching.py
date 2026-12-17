import re

_QUOTES = str.maketrans({"\u2019": "'", "\u2018": "'", "\u201c": '"', "\u201d": '"'})
_FINAL_PUNCTUATION = re.compile(r"[.!?\s]+$")


def normalize_answer(text: str) -> str:
    """The form used to compare two English sentences: same words in the same order is the same sentence.

    Ignored: surrounding and repeated spaces, letter case, typographic quotes and the final . ! ?
    """
    folded = " ".join(text.translate(_QUOTES).split()).casefold()
    return _FINAL_PUNCTUATION.sub("", folded)


def matches_right_answer(answer: str, right_answers: list[str]) -> str | None:
    """The saved right answer that equals `answer` once normalized, or None."""
    wanted = normalize_answer(answer)
    if not wanted:
        return None
    return next((right for right in right_answers if normalize_answer(right) == wanted), None)
