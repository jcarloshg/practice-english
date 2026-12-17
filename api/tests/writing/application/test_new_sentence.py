import pytest

from src.writing.application.new_sentence import NewSentence
from src.writing.application.start_practice import StartPractice
from src.writing.domain.errors import ModelTimeout, SessionNotFound
from tests.writing.fakes import FakeWritingModel, InMemoryPracticeRepository


def test_new_sentence_asks_the_model_with_the_session_grammar():
    repo, model = InMemoryPracticeRepository(), FakeWritingModel(sentences=["Uno", "Dos"])
    StartPractice(repo, model).execute("future")

    conversation = NewSentence(repo, model).execute(1)

    assert [s.text for s in conversation.sentences] == ["Uno", "Dos"]
    assert model.sentence_calls == ["future", "future"]


def test_new_sentence_for_an_unknown_session_raises():
    with pytest.raises(SessionNotFound):
        NewSentence(InMemoryPracticeRepository(), FakeWritingModel()).execute(9)


def test_new_sentence_reports_the_session_id_when_the_model_times_out():
    repo = InMemoryPracticeRepository()
    StartPractice(repo, FakeWritingModel()).execute("future")

    with pytest.raises(ModelTimeout) as raised:
        NewSentence(repo, FakeWritingModel(sentences=[ModelTimeout()])).execute(1)

    assert raised.value.session_id == 1
