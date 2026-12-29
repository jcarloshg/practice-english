from dataclasses import asdict

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from ..domain.statistics import NoScores, analyse
from .csv_parser import InvalidCsv, parse_scores

MAX_BYTES = 1_000_000


class StatsOut(BaseModel):
    name: str
    count: int
    median: float
    std: float | None


class LevelScoreOut(BaseModel):
    level: str
    similarity: float


class AnalysisOut(BaseModel):
    total: int
    overall: StatsOut
    by_level: list[StatsOut]
    by_type: list[StatsOut]
    by_word: list[StatsOut]
    level_scores: list[LevelScoreOut]


def _error(status: int, message: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"message": message})


def create_model_analysis_router() -> APIRouter:
    router = APIRouter(prefix="/model-analysis", tags=["model analysis"])

    @router.post("", response_model=AnalysisOut)
    def analyse_file(file: UploadFile = File(...)):
        content = file.file.read(MAX_BYTES + 1)
        if len(content) > MAX_BYTES:
            return _error(413, "The file is larger than 1 MB.")
        try:
            analysis = analyse(parse_scores(content))
        except InvalidCsv as error:
            return _error(422, str(error))
        except NoScores:
            return _error(422, "The file has no similarity scores.")
        return AnalysisOut(**asdict(analysis))

    return router
