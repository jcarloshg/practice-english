from src.writing.domain.entities import Attempt, PracticeSentence, SentenceSummary


def attempt(score):
    return Attempt(1, 1, "answer", score, "feedback", "t")


def test_attempt_is_passed_at_90_and_not_at_89():
    assert attempt(90).passed is True
    assert attempt(89).passed is False


def test_sentence_passed_follows_its_stored_status():
    sentence = PracticeSentence(1, 1, "texto", "t", (attempt(50), attempt(95)), status="passed")

    assert sentence.passed is True
    assert PracticeSentence(1, 1, "texto", "t", (attempt(95),), status="pending").passed is False


def test_summary_without_attempts_has_no_best_score():
    summary = SentenceSummary(1, 1, "texto", "past", "pending", None, 0, None, "t")

    assert summary.best_score is None and summary.attempts_count == 0


def test_sentence_without_attempts_is_not_passed():
    assert PracticeSentence(1, 1, "texto", "t").passed is False
