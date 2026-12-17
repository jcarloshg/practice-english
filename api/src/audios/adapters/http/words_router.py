from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ...application.list_word_clicks import ListWordClicks
from ...application.register_word_click import RegisterWordClick
from ...domain.errors import AudioNotFound, InvalidWord, WordNotInScript


class WordClicksOut(BaseModel):
    audio_id: int
    word: str
    clicks: int


def create_words_router(register: RegisterWordClick, list_clicks: ListWordClicks) -> APIRouter:
    router = APIRouter(prefix="/audios/{audio_id}/words", tags=["words"])

    @router.post("/{word}/clicks", response_model=WordClicksOut)
    def click(audio_id: int, word: str):
        try:
            result = register.execute(audio_id, word)
        except AudioNotFound:
            raise HTTPException(status_code=404, detail="Audio not found")
        except InvalidWord:
            raise HTTPException(status_code=422, detail="Invalid word")
        except WordNotInScript:
            raise HTTPException(status_code=404, detail="Word not in the audio script")
        return WordClicksOut(audio_id=result.audio_id, word=result.word, clicks=result.clicks)

    @router.get("", response_model=dict[str, int])
    def counts(audio_id: int):
        try:
            return list_clicks.execute(audio_id)
        except AudioNotFound:
            raise HTTPException(status_code=404, detail="Audio not found")

    return router
