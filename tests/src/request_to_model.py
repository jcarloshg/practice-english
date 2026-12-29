"""Translate Spanish sentences to English with the local Ollama service."""

import json
import os
import urllib.request
from pathlib import Path

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


def load_env(path: Path) -> None:
    """Load KEY=value lines; variables already set in the shell win."""
    if not path.exists():
        return
    for line in path.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip())


load_env(ENV_FILE)

URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:3b")
TIMEOUT = float(os.getenv("OLLAMA_TIMEOUT_SECONDS", "120"))
INSTRUCTIONS = (
    "You are an English teacher. Translate the user's Spanish sentence into "
    "English. Reply with the English sentence only, without quotes or notes."
)


def translate_to_english(example_spanish: str) -> str:
    """Return the English translation of a Spanish sentence.

    Raises urllib.error.URLError if Ollama cannot be reached or rejects the request.
    """
    payload = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": INSTRUCTIONS},
            {"role": "user", "content": example_spanish},
        ],
        "stream": False,
        "options": {"temperature": 0},
    }
    request = urllib.request.Request(
        f"{URL}/api/chat",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        return json.load(response)["message"]["content"].strip()
