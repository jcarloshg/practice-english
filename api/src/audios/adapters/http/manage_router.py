from pathlib import PurePosixPath

from fastapi import APIRouter, File, Form, HTTPException, Response, UploadFile

from ...application.create_audio import CreateAudio
from ...application.delete_audio import DeleteAudio
from ...application.update_audio import UpdateAudio
from ...domain.errors import AudioAlreadyExists, AudioNotFound, InvalidRelativePath, UnsupportedAudioFile
from .schemas import AudioOut


def create_manage_router(create: CreateAudio, update: UpdateAudio, delete: DeleteAudio) -> APIRouter:
    router = APIRouter(prefix="/audios", tags=["audios"])

    def _translate(error: Exception) -> HTTPException:
        if isinstance(error, AudioNotFound):
            return HTTPException(status_code=404, detail="Audio not found")
        if isinstance(error, AudioAlreadyExists):
            return HTTPException(status_code=409, detail="An audio with this title already exists")
        if isinstance(error, UnsupportedAudioFile):
            return HTTPException(status_code=422, detail="Use an mp3, wav, ogg or m4a file")
        return HTTPException(status_code=422, detail="Invalid title or file name")

    expected = (AudioNotFound, AudioAlreadyExists, UnsupportedAudioFile, InvalidRelativePath)

    @router.post("", response_model=AudioOut, status_code=201)
    async def create_one(title: str = Form(...), script: str = Form(""), file: UploadFile = File(...)):
        content = await file.read()
        try:
            audio = create.execute(title, PurePosixPath(file.filename or "").suffix, content, script)
        except expected as error:
            raise _translate(error)
        return AudioOut.from_domain(audio)

    @router.patch("/{audio_id}", response_model=AudioOut)
    async def update_one(audio_id: int, script: str | None = Form(None), file: UploadFile | None = File(None)):
        content = await file.read() if file is not None else None
        try:
            audio = update.execute(audio_id, script, file.filename if file is not None else None, content)
        except expected as error:
            raise _translate(error)
        return AudioOut.from_domain(audio)

    @router.delete("/{audio_id}", status_code=204)
    def delete_one(audio_id: int):
        try:
            delete.execute(audio_id)
        except expected as error:
            raise _translate(error)
        return Response(status_code=204)

    return router
