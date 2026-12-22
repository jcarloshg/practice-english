import pytest

from src.writing.application.start_practice import StartPractice
from src.writing.domain.errors import InvalidGrammar, InvalidModelReply, ModelUnavailable
from tests.writing.fakes import FakeWritingModel, FakeWritingModels, InMemoryPracticeRepository


def test_start_saves_the_grammar_asks_the_model_and_saves_the_sentence():
    repo, model = InMemoryPracticeRepository(), FakeWritingModel(sentences=["Hola mundo"])

    conversation = StartPractice(repo, FakeWritingModels(model)).execute("  present perfect ")

    assert conversation.grammar == "present perfect"
    assert [s.text for s in conversation.sentences] == ["Hola mundo"]
    assert model.sentence_calls == ["present perfect"]


def test_start_keeps_the_session_when_the_model_is_unavailable():
    repo, model = InMemoryPracticeRepository(), FakeWritingModel(sentences=[ModelUnavailable()])

    with pytest.raises(ModelUnavailable) as raised:
        StartPractice(repo, FakeWritingModels(model)).execute("past simple")

    assert raised.value.session_id == 1
    assert len(repo.sessions) == 1 and repo.sentences == []


def test_start_rejects_invalid_grammar_before_any_model_call():
    repo, model = InMemoryPracticeRepository(), FakeWritingModel()

    with pytest.raises(InvalidGrammar):
        StartPractice(repo, FakeWritingModels(model)).execute("")

    assert model.sentence_calls == [] and repo.sessions == []


def test_start_retries_an_empty_sentence_once():
    repo, model = InMemoryPracticeRepository(), FakeWritingModel(sentences=["", "Buenos días"])

    conversation = StartPractice(repo, FakeWritingModels(model)).execute("greetings")

    assert conversation.sentences[0].text == "Buenos días"
    assert len(model.sentence_calls) == 2


def test_start_fails_after_two_invalid_sentences_and_saves_no_sentence():
    repo, model = InMemoryPracticeRepository(), FakeWritingModel(sentences=["", ""])

    with pytest.raises(InvalidModelReply):
        StartPractice(repo, FakeWritingModels(model)).execute("greetings")

    assert repo.sentences == []


def test_the_model_name_is_saved_with_the_sentence():
    repo = InMemoryPracticeRepository()

    StartPractice(repo, FakeWritingModels(FakeWritingModel(name="llama3.2:3b"))).execute("past")

    assert repo.sentences[0].model == "llama3.2:3b" and repo.sentences[0].status == "pending"
