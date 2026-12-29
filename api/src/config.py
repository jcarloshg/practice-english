import os
from dataclasses import dataclass
from pathlib import Path

_API_DIR = Path(__file__).resolve().parent.parent

DEFAULT_OLLAMA_URL = "http://localhost:11434"
# Default of model/.env.example; the model comparison script (model/ollama_smoke.py) decides the final one.
DEFAULT_OLLAMA_MODEL = "llama3.2:3b"
DEFAULT_OLLAMA_TIMEOUT_SECONDS = 120.0


@dataclass(frozen=True)
class Config:
    audios_dir: Path
    db_path: Path
    words_csv: Path = _API_DIR.parent / "tests" / "src" / "words.csv"
    ollama_url: str = DEFAULT_OLLAMA_URL
    ollama_model: str = DEFAULT_OLLAMA_MODEL
    ollama_timeout_seconds: float = DEFAULT_OLLAMA_TIMEOUT_SECONDS


def load_config() -> Config:
    return Config(
        audios_dir=Path(os.environ.get("AUDIOS_DIR", _API_DIR / "storage" / "audios")),
        db_path=Path(os.environ.get("DB_PATH", _API_DIR / "audios.db")),
        words_csv=Path(os.environ.get("WORDS_CSV", _API_DIR.parent / "tests" / "src" / "words.csv")),
        ollama_url=os.environ.get("OLLAMA_URL", DEFAULT_OLLAMA_URL),
        ollama_model=os.environ.get("OLLAMA_MODEL", DEFAULT_OLLAMA_MODEL),
        ollama_timeout_seconds=float(os.environ.get("OLLAMA_TIMEOUT_SECONDS", DEFAULT_OLLAMA_TIMEOUT_SECONDS)),
    )
