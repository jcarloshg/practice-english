from src.writing.domain.entities import Attempt, PracticeSentence


def attempt(score):
    return Attempt(1, 1, "answer", score, "feedback", "t")


def test_attempt_is_passed_at_90_and_not_at_89():
    assert attempt(90).passed is True
    assert attempt(89).passed is False


def test_sentence_is_passed_when_any_attempt_passed():
    sentence = PracticeSentence(1, 1, "texto", "t", (attempt(50), attempt(95)))

    assert sentence.passed is True


def test_sentence_without_attempts_is_not_passed():
    assert PracticeSentence(1, 1, "texto", "t").passed is False
