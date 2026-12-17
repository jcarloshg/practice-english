from ..domain.errors import AudioNotFound
from ..ports.audio_folder import AudioFolder
from ..ports.audio_repository import AudioRepository


class DeleteAudio:
    def __init__(self, repository: AudioRepository, folder: AudioFolder) -> None:
        self._repository = repository
        self._folder = folder

    def execute(self, audio_id: int) -> None:
        audio = self._repository.get(audio_id)
        if audio is None:
            raise AudioNotFound(audio_id)
        self._folder.delete(audio.relative_path)
        self._repository.delete(audio_id)
