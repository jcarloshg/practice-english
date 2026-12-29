"""Measure how alike two strings are."""

from difflib import SequenceMatcher


def similarity(str_01: str, str_02: str) -> float:
    """Return how alike two strings are, from 0 to 100, ignoring case."""
    ratio = SequenceMatcher(None, str_01.lower(), str_02.lower()).ratio()
    return round(ratio * 100, 2)
