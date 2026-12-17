from ..domain.audio import Audio
from ..domain.errors import AudioNotFound
from ..ports.audio_repository import AudioRepository


class GetAudio:
    def __init__(self, repository: AudioRepository) -> None:
        self._repository = repository

    def execute(self, audio_id: int) -> Audio:
        audio = self._repository.get(audio_id)
        if audio is None:
            raise AudioNotFound(audio_id)
        return audio
