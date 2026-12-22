import pytest

from src.writing.application.get_latest_conversation import GetLatestConversation
from src.writing.application.start_practice import StartPractice
from src.writing.domain.errors import SessionNotFound
from tests.writing.fakes import FakeWritingModel, FakeWritingModels, InMemoryPracticeRepository


def test_latest_conversation_returns_the_newest_session():
    repo, model = InMemoryPracticeRepository(), FakeWritingModel()
    StartPractice(repo, FakeWritingModels(model)).execute("past simple")
    StartPractice(repo, FakeWritingModels(model)).execute("future")

    assert GetLatestConversation(repo).execute().grammar == "future"


def test_latest_conversation_with_no_sessions_raises():
    with pytest.raises(SessionNotFound):
        GetLatestConversation(InMemoryPracticeRepository()).execute()
