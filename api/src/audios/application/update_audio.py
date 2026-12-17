from ..domain.audio import Audio
from ..domain.errors import AudioNotFound
from ..ports.audio_folder import AudioFolder
from ..ports.audio_repository import AudioRepository


class UpdateAudio:
    """Changes the script and/or replaces the audio file. Leaves untouched what is not given."""

    def __init__(self, repository: AudioRepository, folder: AudioFolder) -> None:
        self._repository = repository
        self._folder = folder

    def execute(
        self,
        audio_id: int,
        script: str | None = None,
        filename: str | None = None,
        content: bytes | None = None,
    ) -> Audio:
        audio = self._repository.get(audio_id)
        if audio is None:
            raise AudioNotFound(audio_id)
        path = audio.relative_path
        if content is not None and filename:
            path = self._folder.replace(path, filename, content)
        new_script = audio.script if script is None else script.strip()
        if script is not None:
            self._folder.write_script(path, new_script)
        return self._repository.update(audio_id, path, new_script)
