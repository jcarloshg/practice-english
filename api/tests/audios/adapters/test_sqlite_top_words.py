from src.audios.adapters.sqlite_word_click_repository import SqliteWordClickRepository
from src.audios.domain.word import Word


def test_sums_clicks_over_audios_and_orders_by_count_then_word(tmp_path):
    # Arrange
    repo = SqliteWordClickRepository(tmp_path / "db.sqlite")
    for audio_id, word, times in [(1, "world", 1), (1, "hello", 2), (2, "hello", 2), (2, "stop", 4)]:
        for _ in range(times):
            repo.increment(audio_id, Word(word))
    # Act
    result = repo.top(10)
    # Assert
    assert result == [("hello", 4), ("stop", 4), ("world", 1)]


def test_applies_the_limit(tmp_path):
    # Arrange
    repo = SqliteWordClickRepository(tmp_path / "db.sqlite")
    for word in ["a", "b", "c"]:
        repo.increment(1, Word(word))
    # Act / Assert
    assert len(repo.top(2)) == 2


def test_returns_an_empty_list_without_clicks(tmp_path):
    assert SqliteWordClickRepository(tmp_path / "db.sqlite").top(10) == []
