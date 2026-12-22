import pytest

from src.writing.application.start_practice import StartPractice
from src.writing.application.submit_attempt import SubmitAttempt
from src.writing.domain.errors import InvalidAnswer, InvalidModelReply, ModelTimeout, ModelUnavailable, SentenceNotFound
from src.writing.ports.writing_model import Evaluation
from tests.writing.fakes import FakeWritingModel, FakeWritingModels, InMemoryPracticeRepository


def started(evaluations):
    repo = InMemoryPracticeRepository()
    model = FakeWritingModel(evaluations=evaluations)
    StartPractice(repo, FakeWritingModels(model)).execute("present perfect")
    return repo, model


def test_submit_saves_answer_score_and_feedback_and_returns_not_passed():
    repo, model = started([Evaluation(72, "Almost.")])

    attempt = SubmitAttempt(repo, FakeWritingModels(model)).execute(1, " I have lived here ")

    assert (attempt.answer, attempt.score, attempt.feedback, attempt.passed) == ("I have lived here", 72, "Almost.", False)
    assert repo.attempts == [attempt]
    assert model.evaluate_calls == [("present perfect", "Yo he vivido aquí.", "I have lived here")]


def test_submit_with_score_95_is_passed():
    repo, model = started([Evaluation(95, "Great.")])

    assert SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "I have lived here").passed is True


def test_submit_retries_once_on_an_invalid_reply_then_succeeds():
    repo, model = started([InvalidModelReply(), Evaluation(80, "ok")])

    attempt = SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "answer")

    assert attempt.score == 80 and len(model.evaluate_calls) == 2


def test_two_invalid_replies_save_nothing():
    repo, model = started([InvalidModelReply(), InvalidModelReply()])

    with pytest.raises(InvalidModelReply):
        SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "answer")

    assert repo.attempts == []


@pytest.mark.parametrize("error", [ModelTimeout(), ModelUnavailable()])
def test_submit_does_not_retry_on_timeout_or_unavailable(error):
    repo, model = started([error])

    with pytest.raises(type(error)):
        SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "answer")

    assert len(model.evaluate_calls) == 1 and repo.attempts == []


@pytest.mark.parametrize("bad", [Evaluation(150, "x"), Evaluation(None, "x"), Evaluation(50, ""), Evaluation(7.5, "x")])
def test_submit_treats_an_out_of_range_or_incomplete_evaluation_as_an_invalid_reply(bad):
    repo, model = started([bad])

    with pytest.raises(InvalidModelReply):
        SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "answer")

    assert len(model.evaluate_calls) == 2 and repo.attempts == []


def test_submit_for_an_unknown_sentence_raises():
    with pytest.raises(SentenceNotFound):
        SubmitAttempt(InMemoryPracticeRepository(), FakeWritingModels(FakeWritingModel())).execute(5, "answer")


def test_submit_rejects_an_invalid_answer_before_any_model_call():
    repo, model = started([Evaluation(50, "x")])

    with pytest.raises(InvalidAnswer):
        SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "")

    assert model.evaluate_calls == []


def test_a_score_of_90_marks_the_sentence_passed_and_89_does_not():
    for score, status in ((90, "passed"), (89, "pending")):
        repo, model = started([Evaluation(score, "ok")])

        SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "answer")

        assert repo.get_sentence(1).status == status


def test_a_passed_sentence_stays_passed_after_a_lower_attempt():
    repo, model = started([Evaluation(95, "ok"), Evaluation(20, "bad")])
    submit = SubmitAttempt(repo, FakeWritingModels(model))

    submit.execute(1, "first")
    submit.execute(1, "second")

    assert repo.get_sentence(1).status == "passed"


def test_submit_saves_the_right_answer_with_the_attempt():
    repo, model = started([Evaluation(62, "Almost.", " I have lived here since 2020. ")])

    attempt = SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "I live here since 2020")

    assert attempt.right_answer == "I have lived here since 2020."
    assert repo.attempts[0].right_answer == "I have lived here since 2020."


@pytest.mark.parametrize("bad", ["", "   ", "x" * 501, 7])
def test_a_bad_right_answer_is_retried_once_then_nothing_is_saved(bad):
    repo, model = started([Evaluation(80, "ok", bad)])

    with pytest.raises(InvalidModelReply):
        SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "answer")

    assert repo.attempts == [] and len(model.evaluate_calls) == 2


def test_a_bad_right_answer_followed_by_a_good_one_saves_the_second():
    repo, model = started([Evaluation(80, "ok", ""), Evaluation(85, "better", "Right.")])

    attempt = SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "answer")

    assert (attempt.score, attempt.right_answer) == (85, "Right.")


def with_a_right_answer(right="I have lived here for five years."):
    repo, model = started([Evaluation(60, "Close.", right)])
    SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "I live here")
    model.evaluate_calls.clear()
    model.known_right_answers_calls.clear()
    return repo, model


@pytest.mark.parametrize("typed", ["i have lived here for five years", " I have  lived here for five years! "])
def test_a_copied_right_answer_passes_with_100_and_does_not_call_the_model(typed):
    repo, model = with_a_right_answer()

    attempt = SubmitAttempt(repo, FakeWritingModels(model)).execute(1, typed)

    assert (attempt.score, attempt.passed, attempt.right_answer) == (100, True, "I have lived here for five years.")
    assert repo.get_sentence(1).passed is True
    assert model.evaluate_calls == []


def test_a_copied_right_answer_passes_even_if_the_model_is_down():
    repo, _ = with_a_right_answer()
    down = FakeWritingModel(evaluations=[ModelUnavailable()])

    attempt = SubmitAttempt(repo, FakeWritingModels(down)).execute(1, "I have lived here for five years.")

    assert attempt.passed is True


def test_a_different_answer_still_goes_to_the_model_with_the_known_right_answers():
    repo, model = with_a_right_answer()

    SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "I live here for five years.")

    assert len(model.evaluate_calls) == 1
    assert model.known_right_answers_calls == [("I have lived here for five years.",)]


def test_the_first_answer_of_a_sentence_goes_to_the_model_with_no_reference():
    repo, model = started([Evaluation(60, "Close.")])

    SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "I live here")

    assert model.known_right_answers_calls == [()]
