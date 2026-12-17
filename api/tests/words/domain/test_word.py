import pytest

from src.words.domain.errors import InvalidWord
from src.words.domain.word import Word


def test_normalizes_case_and_edge_punctuation():
    raw = "Hello,"

    word = Word(raw)

    assert word.value == "hello"


def test_keeps_inner_apostrophe():
    raw = "Don't"

    word = Word(raw)

    assert word.value == "don't"


@pytest.mark.parametrize("raw", ["", "   ", "!!!", "a" * 51, "a/b", "a b", "x;DROP"])
def test_rejects_empty_too_long_and_bad_charset(raw):
    with pytest.raises(InvalidWord):
        Word(raw)
