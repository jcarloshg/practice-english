from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from ...application.get_audio import GetAudio
from ...application.list_audios import ListAudios
from ...domain.errors import AudioNotFound
from .schemas import AudioOut


def create_router(list_audios: ListAudios, get_audio: GetAudio, audios_dir: Path) -> APIRouter:
    root = audios_dir.resolve()
    router = APIRouter(prefix="/audios", tags=["audios"])

    @router.get("", response_model=list[AudioOut])
    def list_all():
        return [AudioOut.from_domain(a) for a in list_audios.execute()]

    @router.get("/{audio_id}", response_model=AudioOut)
    def get_one(audio_id: int):
        try:
            return AudioOut.from_domain(get_audio.execute(audio_id))
        except AudioNotFound:
            raise HTTPException(status_code=404, detail="Audio not found")

    @router.get("/{audio_id}/file")
    def get_file(audio_id: int):
        try:
            audio = get_audio.execute(audio_id)
        except AudioNotFound:
            raise HTTPException(status_code=404, detail="Audio not found")
        path = (root / audio.relative_path.value).resolve()
        if not path.is_relative_to(root) or not path.is_file():
            raise HTTPException(status_code=404, detail="Audio file not found")
        return FileResponse(path)  # supports HTTP Range requests

    return router
