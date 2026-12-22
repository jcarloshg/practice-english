from src.writing.application.list_sentences import ListSentences
from src.writing.application.start_practice import StartPractice
from tests.writing.fakes import FakeWritingModel, FakeWritingModels, InMemoryPracticeRepository


def test_lists_newest_first_and_respects_the_limit():
    repo, model = InMemoryPracticeRepository(), FakeWritingModel(sentences=["Uno", "Dos", "Tres"])
    for grammar in ("a", "b", "c"):
        StartPractice(repo, FakeWritingModels(model)).execute(grammar)

    rows = ListSentences(repo).execute(2)

    assert [r.text for r in rows] == ["Tres", "Dos"]
    assert rows[0].grammar == "c" and rows[0].status == "pending"


def test_an_empty_history_gives_an_empty_list():
    assert ListSentences(InMemoryPracticeRepository()).execute() == []
