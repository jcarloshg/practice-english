"""Compares candidate Ollama models on the real Write-page prompts and prints a table.

Run with the API's virtualenv (it has httpx) while the compose stack is up:

    docker compose -f model/docker-compose.yml up -d
    api/.venv/bin/python model/ollama_smoke.py                       # default candidates
    api/.venv/bin/python model/ollama_smoke.py llama3.2:3b qwen2.5:3b

Each model must already be pulled (`docker compose -f model/docker-compose.yml exec ollama ollama pull <name>`).
Not part of the automated tests: it needs the real model and is slow.
"""

import os
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "api"))

from src.writing.adapters.ollama_writing_model import OllamaWritingModel  # noqa: E402
from src.writing.domain.errors import ModelError  # noqa: E402
from src.writing.domain.values import Score  # noqa: E402

CANDIDATES = ["llama3.2:3b", "qwen2.5:3b", "gemma2:2b"]
URL = os.environ.get("OLLAMA_URL", "http://localhost:11434")
TIMEOUT = float(os.environ.get("OLLAMA_TIMEOUT_SECONDS", "120"))

GRAMMAR = "present perfect"
SENTENCE = "Yo he vivido en esta ciudad durante cinco años."
# (English answer, lowest score we accept, highest score we accept). Hand-made rubric.
ANSWERS = [
    ("I have lived in this city for five years.", 90, 100),
    ("I have lived in this town for five years.", 85, 100),
    ("I've lived in this city for five years.", 90, 100),
    ("I live in this city for five years.", 30, 80),
    ("I lived in this city for five years.", 40, 85),
    ("I have live in this city for five years.", 40, 85),
    ("I am living in this city since five years.", 20, 70),
    ("I have lived in this city five years.", 40, 85),
    ("I have lived in this city for five year.", 60, 89),
    ("I has lived in this city for five years.", 40, 85),
    ("I will live in this city five years.", 0, 50),
    ("Yo he vivido en esta ciudad durante cinco años.", 0, 20),
    ("The cat is on the table.", 0, 20),
    ("I have lived in this city.", 20, 75),
    ("I have been living in this city for five years.", 70, 100),
    ("Five years in this city I have lived.", 40, 90),
    ("I have lived in this citty for five years.", 70, 95),
    ("have lived city five years", 0, 60),
    ("I have lived in this city for 5 years.", 85, 100),
    ("I have lived in that city for five years.", 40, 90),
]


def run(name: str) -> None:
    model = OllamaWritingModel(URL, name, TIMEOUT)
    print(f"\n=== {name} ===")
    try:
        started = time.monotonic()
        sentence = model.generate_sentence(GRAMMAR)
        print(f"sentence ({time.monotonic() - started:.1f}s): {sentence}")
    except ModelError as error:
        print(f"cannot generate a sentence: {type(error).__name__}")
        return
    inside, valid, total_seconds = 0, 0, 0.0
    for answer, low, high in ANSWERS:
        started = time.monotonic()
        try:
            evaluation = model.evaluate(GRAMMAR, SENTENCE, answer)
            score = Score(evaluation.score).value
            valid += 1
            ok = low <= score <= high
            inside += ok
            mark = "ok " if ok else "OFF"
        except Exception as error:  # report every kind of bad reply, keep going
            score, mark = "-", f"ERR({type(error).__name__})"
        seconds = time.monotonic() - started
        total_seconds += seconds
        print(f"{mark:<22} {str(score):>4} [{low:>3}-{high:<3}] {seconds:5.1f}s  {answer}")
        if not mark.startswith("ERR"):
            print(f"{'':<22} right answer: {evaluation.right_answer}")
    n = len(ANSWERS)
    print(f"valid replies {valid}/{n} | scores in expected range {inside}/{n} | mean {total_seconds / n:.1f}s per answer")


if __name__ == "__main__":
    for candidate in sys.argv[1:] or CANDIDATES:
        run(candidate)
