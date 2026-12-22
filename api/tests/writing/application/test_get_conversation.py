import pytest

from src.writing.application.get_conversation import GetConversation
from src.writing.application.start_practice import StartPractice
from src.writing.application.submit_attempt import SubmitAttempt
from src.writing.domain.errors import SessionNotFound
from src.writing.ports.writing_model import Evaluation
from tests.writing.fakes import FakeWritingModel, FakeWritingModels, InMemoryPracticeRepository


def test_get_conversation_returns_sentences_with_attempts_in_order():
    repo = InMemoryPracticeRepository()
    model = FakeWritingModel(evaluations=[Evaluation(40, "a"), Evaluation(92, "b")])
    StartPractice(repo, FakeWritingModels(model)).execute("future")
    SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "first")
    SubmitAttempt(repo, FakeWritingModels(model)).execute(1, "second")

    conversation = GetConversation(repo).execute(1)

    attempts = conversation.sentences[0].attempts
    assert [a.answer for a in attempts] == ["first", "second"]
    assert conversation.sentences[0].passed is True


def test_get_conversation_for_an_unknown_session_raises():
    with pytest.raises(SessionNotFound):
        GetConversation(InMemoryPracticeRepository()).execute(3)
