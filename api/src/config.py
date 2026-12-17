import os
from dataclasses import dataclass
from pathlib import Path

_API_DIR = Path(__file__).resolve().parent.parent


@dataclass(frozen=True)
class Config:
    audios_dir: Path
    db_path: Path


def load_config() -> Config:
    return Config(
        audios_dir=Path(os.environ.get("AUDIOS_DIR", _API_DIR / "storage" / "audios")),
        db_path=Path(os.environ.get("DB_PATH", _API_DIR / "audios.db")),
    )
