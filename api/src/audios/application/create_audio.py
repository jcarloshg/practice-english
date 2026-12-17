from ..domain.audio import Audio
from ..ports.audio_folder import AudioFolder
from ..ports.audio_repository import AudioRepository


class CreateAudio:
    def __init__(self, repository: AudioRepository, folder: AudioFolder) -> None:
        self._repository = repository
        self._folder = folder

    def execute(self, title: str, extension: str, content: bytes, script: str = "") -> Audio:
        title = title.strip()
        path = self._folder.save(f"{title}{extension}", content)
        script = script.strip()
        if script:
            self._folder.write_script(path, script)
        return self._repository.add(title, path, script)
