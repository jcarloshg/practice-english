from pathlib import Path

from src.config import load_config


def test_uses_env_values(monkeypatch):
    monkeypatch.setenv("AUDIOS_DIR", "/tmp/a")
    monkeypatch.setenv("DB_PATH", "/tmp/x.db")

    config = load_config()

    assert config.audios_dir == Path("/tmp/a")
    assert config.db_path == Path("/tmp/x.db")


def test_falls_back_to_defaults_inside_api(monkeypatch):
    monkeypatch.delenv("AUDIOS_DIR", raising=False)
    monkeypatch.delenv("DB_PATH", raising=False)

    config = load_config()

    assert config.audios_dir.name == "audios"
    assert config.db_path.name == "audios.db"
