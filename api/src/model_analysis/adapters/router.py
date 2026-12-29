from dataclasses import asdict

from fastapi import APIRouter
from pydantic import BaseModel

from ..application.list_translation_scores import ListTranslationScores


class TranslationScoreOut(BaseModel):
    word: str
    kind: str
    level: str
    similarity: float


def create_model_analysis_router(list_scores: ListTranslationScores) -> APIRouter:
    router = APIRouter(prefix="/model-analysis", tags=["model analysis"])

    @router.get("", response_model=list[TranslationScoreOut])
    def scores():
        return [TranslationScoreOut(**asdict(score)) for score in list_scores.execute()]

    return router
