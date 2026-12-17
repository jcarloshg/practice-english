from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from ...application.get_top_words import DEFAULT_LIMIT, GetTopWords
from ...application.list_audios_by_word import ListAudiosByWord
from ...domain.errors import InvalidWord
from .schemas import AudioOut


class TopWordOut(BaseModel):
    word: str
    clicks: int


def create_top_words_router(top_words: GetTopWords, by_word: ListAudiosByWord) -> APIRouter:
    router = APIRouter(prefix="/words", tags=["home"])

    @router.get("/top", response_model=list[TopWordOut])
    def top(limit: int = Query(DEFAULT_LIMIT, ge=1, le=50)):
        return [TopWordOut(word=t.word, clicks=t.clicks) for t in top_words.execute(limit)]

    @router.get("/{word}/audios", response_model=list[AudioOut])
    def audios_with(word: str):
        try:
            return [AudioOut.from_domain(a) for a in by_word.execute(word)]
        except InvalidWord:
            raise HTTPException(status_code=422, detail="Invalid word")

    return router
