import pytest

from src.writing.application.list_models import ListModels
from src.writing.application.new_sentence import NewSentence
from src.writing.application.start_practice import StartPractice
from src.writing.application.submit_attempt import SubmitAttempt
from src.writing.domain.errors import ModelNotAvailable, ModelUnavailable
from src.writing.ports.writing_model import Evaluation
from tests.writing.fakes import FakeWritingModel, FakeWritingModels, InMemoryPracticeRepository


def two_models():
    default = FakeWritingModel(sentences=["Uno"], name="default")
    other = FakeWritingModel(sentences=["Dos"], name="other")
    return default, other, FakeWritingModels(default, other)


def test_lists_the_models_with_the_default():
    _, _, models = two_models()

    assert ListModels(models).execute() == (["default", "other"], "default")


def test_uses_and_records_the_chosen_model():
    repo = InMemoryPracticeRepository()
    default, other, models = two_models()

    StartPractice(repo, models).execute("past", "other")
    NewSentence(repo, models).execute(1, "default")

    assert [s.model for s in repo.sentences] == ["other", "default"]
    assert len(other.sentence_calls) == 1 and len(default.sentence_calls) == 1


def test_uses_the_default_without_a_name():
    repo = InMemoryPracticeRepository()
    _, _, models = two_models()

    StartPractice(repo, models).execute("past")

    assert models.selected == [None] and repo.sentences[0].model == "default"


def test_saves_nothing_for_an_unavailable_model():
    repo = InMemoryPracticeRepository()

    with pytest.raises(ModelNotAvailable):
        StartPractice(repo, FakeWritingModels()).execute("past", "x")

    assert repo.sessions == []


def test_passes_a_known_answer_without_selecting_a_model():
    repo = InMemoryPracticeRepository()
    models = FakeWritingModels(FakeWritingModel(evaluations=[Evaluation(50, "No.", "I have lived here.")]))
    StartPractice(repo, models).execute("present perfect")
    SubmitAttempt(repo, models).execute(1, "I live here")
    models.selected.clear()
    models.failure = ModelUnavailable()

    attempt = SubmitAttempt(repo, models).execute(1, "I have lived here.", "gone")

    assert attempt.passed and models.selected == []
