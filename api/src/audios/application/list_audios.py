from ..domain.audio import Audio
from ..ports.audio_repository import AudioRepository


class ListAudios:
    def __init__(self, repository: AudioRepository) -> None:
        self._repository = repository

    def execute(self) -> list[Audio]:
        return sorted(self._repository.list(), key=lambda a: a.name)
