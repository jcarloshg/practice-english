from src.audios.application.list_audios import ListAudios
from src.audios.domain.relative_path import RelativePath
from tests.audios.fakes import InMemoryAudioRepository


def test_lists_audios_ordered_by_name():
    repo = InMemoryAudioRepository()
    repo.add("b", RelativePath("b.mp3"), "")
    repo.add("a", RelativePath("a.mp3"), "")

    result = ListAudios(repo).execute()

    assert [a.name for a in result] == ["a", "b"]
