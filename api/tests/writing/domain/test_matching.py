import pytest

from src.writing.domain.matching import matches_right_answer, normalize_answer

RIGHT = "I have lived here for five years."


@pytest.mark.parametrize(
    "typed",
    ["i have lived here for five years", "  I  have lived   here for five years.  ", "I HAVE LIVED HERE FOR FIVE YEARS!", "I have lived here for five years?!"],
)
def test_ignores_spaces_case_and_final_punctuation(typed):
    assert normalize_answer(typed) == normalize_answer(RIGHT) == "i have lived here for five years"


def test_folds_typographic_apostrophes():
    assert normalize_answer("I haven\u2019t gone.") == normalize_answer("I haven't gone")


def test_keeps_a_changed_word_different():
    assert matches_right_answer("I live here for five years.", [RIGHT]) is None


def test_keeps_inner_punctuation_different():
    assert matches_right_answer("Yes I did", ["Yes, I did."]) is None


def test_matches_any_of_several_right_answers_and_returns_the_saved_text():
    assert matches_right_answer("i went", ["I have gone.", "I went."]) == "I went."


def test_an_empty_list_or_empty_answer_never_matches():
    assert matches_right_answer("I went", []) is None
    assert matches_right_answer("...", ["..."]) is None
