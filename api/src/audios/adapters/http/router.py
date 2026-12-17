from fastapi import APIRouter, HTTPException

from ...application.get_audio import GetAudio
from ...application.list_audios import ListAudios
from ...domain.errors import AudioNotFound
from .schemas import AudioOut


def create_router(list_audios: ListAudios, get_audio: GetAudio) -> APIRouter:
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

    return router
