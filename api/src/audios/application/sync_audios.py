from dataclasses import dataclass

from ..domain.relative_path import RelativePath
from ..ports.audio_folder import AudioFolder
from ..ports.audio_repository import AudioRepository


@dataclass(frozen=True)
class SyncResult:
    added: int
    removed: int


class SyncAudios:
    def __init__(self, repository: AudioRepository, folder: AudioFolder) -> None:
        self._repository = repository
        self._folder = folder

    def execute(self) -> SyncResult:
        found = {item.relative_path.value: item for item in self._folder.scan()}
        known = self._repository.paths()

        added = 0
        for path, item in found.items():
            if path not in known:
                self._repository.add(item.name, item.relative_path, item.script)
                added += 1

        removed = 0
        for path in known - found.keys():
            self._repository.remove(RelativePath(path))
            removed += 1

        return SyncResult(added=added, removed=removed)
