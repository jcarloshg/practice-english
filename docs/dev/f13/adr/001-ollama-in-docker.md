# ADR-001: Ollama in Docker Compose as the local model runtime

## Context
The raw file asks for Docker with Ollama to download free models (FR-015..017). Learner text must stay local (NFR-004).

## Options
1. Hosted API (paid, sends text out). 2. Ollama installed on the host. 3. Ollama in Docker Compose with a model-pull step. 4. llama.cpp server in Docker.

## Decision
Option 3. `model/docker-compose.yml` (every model file lives in the `model/` folder: compose, `.env.example`, `README.md`, `ollama_smoke.py`) with an `ollama` service (named volume, port 11434, healthcheck) and a one-shot `ollama-pull` service that runs `ollama pull $OLLAMA_MODEL` once the healthcheck passes. The API stays on the host and reads `OLLAMA_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_SECONDS`. Default model is chosen by running `model/ollama_smoke.py` (candidates: a 1–4B model such as `llama3.2:3b` or `qwen2.5:3b`; download ≤ 4 GB).

## Consequences
One command starts the model; models are cached in `model/data/` (a bind mount, git-ignored), so they stay with the project folder and never enter git history. CPU-only on Docker Desktop for Mac is slower than native (R3); GPU setup is deferred. The API/front are not containerized (OQ-8 default). Replacing Ollama only needs a new adapter for the `WritingModel` port.
