import pytest

from src.writing.application.new_sentence import NewSentence
from src.writing.application.start_practice import StartPractice
from src.writing.domain.errors import ModelTimeout, SessionNotFound
from tests.writing.fakes import FakeWritingModel, FakeWritingModels, InMemoryPracticeRepository


def test_new_sentence_asks_the_model_with_the_session_grammar():
    repo, model = InMemoryPracticeRepository(), FakeWritingModel(sentences=["Uno", "Dos"])
    StartPractice(repo, FakeWritingModels(model)).execute("future")

    conversation = NewSentence(repo, FakeWritingModels(model)).execute(1)

    assert [s.text for s in conversation.sentences] == ["Uno", "Dos"]
    assert model.sentence_calls == ["future", "future"]


def test_new_sentence_for_an_unknown_session_raises():
    with pytest.raises(SessionNotFound):
        NewSentence(InMemoryPracticeRepository(), FakeWritingModels(FakeWritingModel())).execute(9)


def test_new_sentence_reports_the_session_id_when_the_model_times_out():
    repo = InMemoryPracticeRepository()
    StartPractice(repo, FakeWritingModels(FakeWritingModel())).execute("future")

    with pytest.raises(ModelTimeout) as raised:
        NewSentence(repo, FakeWritingModels(FakeWritingModel(sentences=[ModelTimeout()]))).execute(1)

    assert raised.value.session_id == 1


def test_a_new_sentence_saves_the_model_name():
    from src.writing.application.start_practice import StartPractice

    repo, model = InMemoryPracticeRepository(), FakeWritingModel(sentences=["Uno", "Dos"], name="qwen2.5:3b")
    StartPractice(repo, FakeWritingModels(model)).execute("past")

    NewSentence(repo, FakeWritingModels(model)).execute(1)

    assert [s.model for s in repo.sentences] == ["qwen2.5:3b", "qwen2.5:3b"]
