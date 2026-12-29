from src.model_analysis.adapters.csv_score_source import CsvScoreSource
from src.model_analysis.domain.translation_score import TranslationScore


def test_reads_the_scored_rows_only(tmp_path):
    # Arrange
    path = tmp_path / "words.csv"
    path.write_text("word,type_02,category,similarity\nalways,Frequency,easy,95.45\nnever,Frequency,hard,\n")
    # Act
    scores = CsvScoreSource(path).read()
    # Assert
    assert scores == [TranslationScore("always", "Frequency", "easy", 95.45)]


def test_missing_file_gives_no_scores(tmp_path):
    # Arrange / Act / Assert
    assert CsvScoreSource(tmp_path / "none.csv").read() == []
