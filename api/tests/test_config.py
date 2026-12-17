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


def test_reads_the_ollama_settings_from_the_environment(monkeypatch):
    monkeypatch.setenv("OLLAMA_URL", "http://model:11434")
    monkeypatch.setenv("OLLAMA_MODEL", "qwen2.5:3b")
    monkeypatch.setenv("OLLAMA_TIMEOUT_SECONDS", "30")

    config = load_config()

    assert (config.ollama_url, config.ollama_model, config.ollama_timeout_seconds) == ("http://model:11434", "qwen2.5:3b", 30.0)


def test_ollama_settings_have_defaults_that_match_the_compose_file(monkeypatch):
    for name in ("OLLAMA_URL", "OLLAMA_MODEL", "OLLAMA_TIMEOUT_SECONDS"):
        monkeypatch.delenv(name, raising=False)

    config = load_config()

    assert (config.ollama_url, config.ollama_timeout_seconds) == ("http://localhost:11434", 120.0)
    assert config.ollama_model
