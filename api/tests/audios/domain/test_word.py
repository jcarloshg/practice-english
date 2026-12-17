import pytest

from src.audios.domain.errors import InvalidWord
from src.audios.domain.word import Word, words_in


def test_word_is_lowercased_and_trimmed():
    assert Word("  HeLLo ").value == "hello"


def test_accepts_apostrophes_and_hyphens():
    assert Word("Don’t").value == "don't"
    assert Word("well-known").value == "well-known"


@pytest.mark.parametrize("bad", ["", "  ", "two words", "$$", "a_b", "-x"])
def test_rejects_invalid_words(bad):
    with pytest.raises(InvalidWord):
        Word(bad)


def test_words_in_ignores_case_and_punctuation():
    assert words_in("Hello, World! It's fine.") == {"hello", "world", "it's", "fine"}
