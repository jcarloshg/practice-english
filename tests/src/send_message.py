"""Send one message to the local Ollama service and print the reply."""

import json
import os
import sys
import urllib.error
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
MODEL = os.getenv("OLLAMA_MODEL", "hf.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF:BF16")
TIMEOUT = float(os.getenv("OLLAMA_TIMEOUT_SECONDS", "120"))
MESSAGE = "you are english teacher"


def send_message(message: str) -> str:
    payload = {
        "model": MODEL,
        "messages": [{"role": "user", "content": message}],
        "stream": False,
    }
    request = urllib.request.Request(
        f"{URL}/api/chat",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        return json.load(response)["message"]["content"]


if __name__ == "__main__":
    try:
        print(send_message(MESSAGE))
    except urllib.error.HTTPError as error:
        sys.exit(f"Ollama returned {error.code}: {error.read().decode()}")
    except (urllib.error.URLError, TimeoutError) as error:
        sys.exit(f"Could not reach Ollama at {URL}: {error}")
