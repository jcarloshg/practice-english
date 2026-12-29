import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .audios.adapters.file_system_audio_folder import FileSystemAudioFolder
from .audios.adapters.http.home_router import create_top_words_router
from .audios.adapters.http.manage_router import create_manage_router
from .audios.adapters.http.router import create_router
from .audios.adapters.http.words_router import create_words_router
from .audios.adapters.sqlite_audio_repository import SqliteAudioRepository
from .audios.adapters.sqlite_word_click_repository import SqliteWordClickRepository
from .audios.application.create_audio import CreateAudio
from .audios.application.delete_audio import DeleteAudio
from .audios.application.get_audio import GetAudio
from .audios.application.get_top_words import GetTopWords
from .audios.application.list_audios import ListAudios
from .audios.application.list_audios_by_word import ListAudiosByWord
from .audios.application.list_word_clicks import ListWordClicks
from .audios.application.register_word_click import RegisterWordClick
from .audios.application.sync_audios import SyncAudios
from .audios.application.update_audio import UpdateAudio
from .config import Config, load_config
from .model_analysis.adapters.csv_score_source import CsvScoreSource
from .model_analysis.adapters.router import create_model_analysis_router
from .model_analysis.application.list_translation_scores import ListTranslationScores
from .writing.adapters.http.writing_router import create_writing_router
from .writing.adapters.ollama_writing_models import OllamaWritingModels
from .writing.adapters.sqlite_practice_repository import SqlitePracticeRepository
from .writing.application.get_conversation import GetConversation
from .writing.application.get_latest_conversation import GetLatestConversation
from .writing.application.list_models import ListModels
from .writing.application.list_sentences import ListSentences
from .writing.application.new_sentence import NewSentence
from .writing.application.start_practice import StartPractice
from .writing.application.submit_attempt import SubmitAttempt
from .writing.ports.writing_models import WritingModels

logger = logging.getLogger(__name__)
FRONTEND_ORIGIN = "http://localhost:5173"


def create_app(config: Config | None = None, writing_models: WritingModels | None = None) -> FastAPI:
    config = config or load_config()
    repository = SqliteAudioRepository(config.db_path)
    folder = FileSystemAudioFolder(config.audios_dir)

    result = SyncAudios(repository, folder).execute()
    logger.info("audio sync: %d added, %d removed", result.added, result.removed)

    app = FastAPI(title="Practice English API")
    app.add_middleware(
        CORSMiddleware, allow_origins=[FRONTEND_ORIGIN], allow_methods=["GET", "POST", "PATCH", "DELETE"], allow_headers=["*"]
    )
    app.include_router(create_router(ListAudios(repository), GetAudio(repository), config.audios_dir))
    app.include_router(
        create_manage_router(
            CreateAudio(repository, folder), UpdateAudio(repository, folder), DeleteAudio(repository, folder)
        )
    )
    word_clicks = SqliteWordClickRepository(config.db_path)
    app.include_router(
        create_words_router(RegisterWordClick(repository, word_clicks), ListWordClicks(repository, word_clicks))
    )
    app.include_router(create_top_words_router(GetTopWords(word_clicks), ListAudiosByWord(repository)))
    practice = SqlitePracticeRepository(config.db_path)
    models = writing_models or OllamaWritingModels(config.ollama_url, config.ollama_model, config.ollama_timeout_seconds)
    app.include_router(
        create_writing_router(
            StartPractice(practice, models),
            NewSentence(practice, models),
            SubmitAttempt(practice, models),
            GetConversation(practice),
            GetLatestConversation(practice),
            ListSentences(practice),
            ListModels(models),
        )
    )
    app.include_router(create_model_analysis_router(ListTranslationScores(CsvScoreSource(config.words_csv))))
    return app

