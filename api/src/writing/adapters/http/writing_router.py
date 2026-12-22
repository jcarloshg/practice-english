from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from ...application.get_conversation import GetConversation
from ...application.get_latest_conversation import GetLatestConversation
from ...application.list_models import ListModels
from ...application.list_sentences import ListSentences
from ...application.new_sentence import NewSentence
from ...application.start_practice import StartPractice
from ...application.submit_attempt import SubmitAttempt
from ...domain.errors import (
    InvalidAnswer,
    InvalidGrammar,
    InvalidModelReply,
    ModelError,
    ModelNotAvailable,
    ModelTimeout,
    ModelUnavailable,
    SentenceNotFound,
    SessionNotFound,
)
from .schemas import (
    AnswerIn,
    AttemptOut,
    ConversationOut,
    GrammarIn,
    ModelIn,
    ModelsOut,
    SentenceSummaryOut,
)

# (status, code, message). Messages are plain text: never a stack trace or raw model output.
_MODEL_ERRORS = {
    ModelUnavailable: (503, "model_unavailable", "The AI model is not available. Make sure it is running and try again."),
    ModelTimeout: (504, "model_timeout", "The AI model took too long to answer. Try again."),
    InvalidModelReply: (502, "invalid_model_reply", "The AI model gave an answer we could not use. Try again."),
}


def _error(status: int, code: str, message: str, session_id: int | None = None) -> JSONResponse:
    body: dict = {"code": code, "message": message}
    if session_id is not None:
        body["session_id"] = session_id
    return JSONResponse(status_code=status, content=body)


def _failure(error: Exception) -> JSONResponse:
    if isinstance(error, (InvalidGrammar, InvalidAnswer)):
        return _error(422, "validation_error", str(error))
    if isinstance(error, ModelNotAvailable):
        return _error(422, "model_not_available", "That model is not available. Choose another one.")
    if isinstance(error, SessionNotFound):
        return _error(404, "not_found", "We could not find that practice.")
    if isinstance(error, SentenceNotFound):
        return _error(404, "not_found", "We could not find that sentence.")
    if isinstance(error, ModelError):
        status, code, message = _MODEL_ERRORS[type(error)]
        return _error(status, code, message, error.session_id)
    raise error


def create_writing_router(
    start: StartPractice,
    new_sentence: NewSentence,
    submit: SubmitAttempt,
    get_conversation: GetConversation,
    get_latest: GetLatestConversation,
    list_sentences: ListSentences,
    list_models: ListModels,
) -> APIRouter:
    router = APIRouter(prefix="/write", tags=["write"])
    errors = (InvalidGrammar, InvalidAnswer, SessionNotFound, SentenceNotFound, ModelNotAvailable, ModelError)

    @router.get("/models", response_model=ModelsOut)
    def models():
        try:
            names, default = list_models.execute()
        except errors as error:
            return _failure(error)
        return ModelsOut(models=names, default=default)

    @router.get("/sentences", response_model=list[SentenceSummaryOut])
    def sentences(limit: int = Query(100, ge=1, le=100)):
        return [SentenceSummaryOut.from_domain(s) for s in list_sentences.execute(limit)]

    @router.post("/sessions", status_code=201, response_model=ConversationOut)
    def start_practice(body: GrammarIn):
        try:
            return ConversationOut.from_domain(start.execute(body.grammar, body.model))
        except errors as error:
            return _failure(error)

    # Declared before "/sessions/{session_id}" so "latest" is not parsed as an id.
    @router.get("/sessions/latest", response_model=ConversationOut)
    def latest():
        try:
            return ConversationOut.from_domain(get_latest.execute())
        except errors as error:
            return _failure(error)

    @router.get("/sessions/{session_id}", response_model=ConversationOut)
    def conversation(session_id: int):
        try:
            return ConversationOut.from_domain(get_conversation.execute(session_id))
        except errors as error:
            return _failure(error)

    @router.post("/sessions/{session_id}/sentences", status_code=201, response_model=ConversationOut)
    def add_sentence(session_id: int, body: ModelIn | None = None):
        try:
            return ConversationOut.from_domain(new_sentence.execute(session_id, body.model if body else None))
        except errors as error:
            return _failure(error)

    @router.post("/sentences/{sentence_id}/attempts", status_code=201, response_model=AttemptOut)
    def add_attempt(sentence_id: int, body: AnswerIn):
        try:
            return AttemptOut.from_domain(submit.execute(sentence_id, body.answer, body.model))
        except errors as error:
            return _failure(error)

    return router
