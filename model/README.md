# Local AI model (Ollama)

Everything about the model used by the Write page lives in this folder. Only Ollama runs in Docker; the API and the front run on your machine. All text stays local: nothing is sent to an external AI service.

## Start

Run the commands from the repository root. If your terminal is already inside `model/`, drop `-f model/docker-compose.yml` (for example `docker compose up -d`); otherwise Docker looks for `model/model/docker-compose.yml` and fails.

```sh
docker compose -f model/docker-compose.yml up -d
```

The first start downloads the model (about 2 GB for the default, 3–10 minutes depending on the connection). The model is stored in `model/data/` (git-ignored, never committed), so the next starts download nothing. Check progress with `docker compose -f model/docker-compose.yml logs -f ollama-pull`.

Stop with `docker compose -f model/docker-compose.yml down` (the downloaded model stays in `model/data/`; delete that folder to remove it).

## Choosing a model in the app

The Write pages list every installed model that can write text (`GET /write/models`), and the learner's choice writes the sentences and scores the answers. Pull a model to add it:

```sh
docker compose -f model/docker-compose.yml exec ollama ollama pull qwen2.5:3b
```

`OLLAMA_MODEL` is the default, used until the learner chooses.

## Settings

| Name | Default | Used by |
|---|---|---|
| `OLLAMA_MODEL` | `llama3.2:3b` | compose (which model to pull) and the API (which model to call). Set it to the same value in both |
| `OLLAMA_URL` | `http://localhost:11434` | API |
| `OLLAMA_TIMEOUT_SECONDS` | `120` | API |

To use another model: `OLLAMA_MODEL=qwen2.5:3b docker compose -f model/docker-compose.yml up -d`, then start the API with the same `OLLAMA_MODEL`. See `.env.example`.

## Choosing the model

`ollama_smoke.py` runs the real Write-page prompts against candidate models (default: `llama3.2:3b`, `qwen2.5:3b`, `gemma2:2b`, each 4 GB or less) with 20 hand-scored answers and prints, per model, how many replies were valid, how many scores landed in the expected range, and the time per answer.

```sh
docker compose -f model/docker-compose.yml exec ollama ollama pull qwen2.5:3b   # pull each candidate you test
api/.venv/bin/python model/ollama_smoke.py
```

Pick the model with the most valid replies and in-range scores at an acceptable speed, then set it as the default in `.env.example` and `api/src/config.py`.

## Problems

- `The AI model is not available` on the Write page: Docker is not running, the stack is not up, or the model is still downloading. Run `docker compose -f model/docker-compose.yml ps`.
- Slow answers: Docker on a Mac uses the CPU only. Use a smaller model or raise `OLLAMA_TIMEOUT_SECONDS`.
- One model always fails as "not available": it may not fit in Docker's memory (the Ollama log shows `signal: killed`). `gemma4:12b` needs more than 7.7 GiB. Raise the memory limit in Docker Desktop or pick a smaller model.
