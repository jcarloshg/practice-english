from src.audios.application.sync_audios import SyncAudios
from src.audios.domain.relative_path import RelativePath
from tests.audios.fakes import FakeAudioFolder, InMemoryAudioRepository, found


def test_adds_new_files():
    repo = InMemoryAudioRepository()
    folder = FakeAudioFolder([found("a.mp3"), found("b.wav")])

    result = SyncAudios(repo, folder).execute()

    assert result.added == 2 and repo.paths() == {"a.mp3", "b.wav"}


def test_is_idempotent():
    repo = InMemoryAudioRepository()
    sync = SyncAudios(repo, FakeAudioFolder([found("a.mp3"), found("b.wav")]))

    sync.execute()
    second = sync.execute()

    assert second.added == 0 and len(repo.list()) == 2


def test_removes_records_whose_file_vanished():
    repo = InMemoryAudioRepository()
    repo.add("old", RelativePath("old.mp3"), "")

    result = SyncAudios(repo, FakeAudioFolder([])).execute()

    assert result.removed == 1 and repo.paths() == set()


def test_keeps_existing_records_untouched():
    repo = InMemoryAudioRepository()
    repo.add("a", RelativePath("a.mp3"), "edited")

    SyncAudios(repo, FakeAudioFolder([found("a.mp3", "from disk")])).execute()

    assert repo.list()[0].script == "edited"
