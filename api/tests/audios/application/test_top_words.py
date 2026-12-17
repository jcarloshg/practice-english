from src.audios.application.get_top_words import GetTopWords, TopWord
from src.audios.application.list_audios_by_word import ListAudiosByWord
from src.audios.domain.errors import InvalidWord
from src.audios.domain.relative_path import RelativePath
from tests.audios.fakes import InMemoryAudioRepository
import pytest


class FakeClicks:
    def __init__(self, rows):
        self.rows = rows

    def top(self, limit):
        return self.rows[:limit]


def test_returns_top_words_in_the_order_given_by_the_repository():
    # Arrange
    use_case = GetTopWords(FakeClicks([("hello", 4), ("stop", 2), ("world", 1)]))
    # Act
    result = use_case.execute()
    # Assert
    assert result == [TopWord("hello", 4), TopWord("stop", 2), TopWord("world", 1)]


def test_applies_the_limit():
    # Arrange
    use_case = GetTopWords(FakeClicks([("a", 3), ("b", 2), ("c", 1)]))
    # Act / Assert
    assert [t.word for t in use_case.execute(2)] == ["a", "b"]


def test_returns_an_empty_list_without_clicks():
    assert GetTopWords(FakeClicks([])).execute() == []


def make_audios():
    repo = InMemoryAudioRepository()
    repo.add("one", RelativePath("one.mp3"), "Hello, world!")
    repo.add("two", RelativePath("two.mp3"), "Don't stop")
    repo.add("three", RelativePath("three.mp3"), "Say hello again")
    return repo


def test_lists_audios_whose_script_contains_the_word_ignoring_case():
    # Arrange
    use_case = ListAudiosByWord(make_audios())
    # Act
    result = use_case.execute("HELLO")
    # Assert
    assert [a.name for a in result] == ["one", "three"]


def test_matches_whole_words_only():
    assert ListAudiosByWord(make_audios()).execute("hell") == []


def test_rejects_an_invalid_word():
    with pytest.raises(InvalidWord):
        ListAudiosByWord(make_audios()).execute("a/b")
