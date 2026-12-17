import pytest

from src.writing.domain.errors import InvalidAnswer, InvalidFeedback, InvalidGrammar, InvalidRightAnswer, InvalidScore, InvalidSentence
from src.writing.domain.values import Answer, Feedback, Grammar, RightAnswer, Score, SentenceText


def test_grammar_is_trimmed_and_accepted():
    grammar = Grammar("  present perfect ")

    assert grammar.value == "present perfect"


@pytest.mark.parametrize("text", ["", "   ", "x" * 201])
def test_grammar_rejects_empty_and_over_200_chars(text):
    with pytest.raises(InvalidGrammar):
        Grammar(text)


def test_grammar_accepts_exactly_200_chars():
    assert len(Grammar("x" * 200).value) == 200


@pytest.mark.parametrize("text", ["", "  ", "x" * 501])
def test_answer_rejects_empty_and_over_500_chars(text):
    with pytest.raises(InvalidAnswer):
        Answer(text)


def test_sentence_and_feedback_reject_empty_and_non_text():
    with pytest.raises(InvalidSentence):
        SentenceText("")
    with pytest.raises(InvalidSentence):
        SentenceText(None)
    with pytest.raises(InvalidFeedback):
        Feedback("  ")


@pytest.mark.parametrize("value", [0, 1, 90, 100])
def test_score_accepts_integers_from_0_to_100(value):
    assert Score(value).value == value


@pytest.mark.parametrize("value", [-1, 101, 7.5, "80", None, True])
def test_score_rejects_out_of_range_and_non_integers(value):
    with pytest.raises(InvalidScore):
        Score(value)


def test_right_answer_is_trimmed_and_accepts_1_and_500_chars():
    assert RightAnswer("  I have lived here.  ").value == "I have lived here."
    assert RightAnswer("x").value == "x" and len(RightAnswer("x" * 500).value) == 500


@pytest.mark.parametrize("value", ["", "   ", "x" * 501, None, 7, ["a"]])
def test_right_answer_rejects_empty_too_long_and_non_text(value):
    with pytest.raises(InvalidRightAnswer):
        RightAnswer(value)
