# Tests

Python environment and local Ollama service for tests. Run every command from the repository root.

## Python environment

```sh
python3 -m venv tests/.venv
source tests/.venv/bin/activate
python -m pip install --upgrade pip
```

Install packages with `pip install <package>`. `tests/.venv/` is git-ignored.

If `venv` fails with `ensurepip is not available`, run `sudo apt install python3-venv`, delete `tests/.venv`, and try again.

## Ollama

```sh
docker compose -f tests/docker-compose.yml up -d
docker compose -f tests/docker-compose.yml down
```

The compose file does not download any model. It reuses the models in `model/data/`. Check what is there:

```sh
docker compose -f tests/docker-compose.yml exec ollama ollama list
```

If the model you need is missing, pull it (about 2 GB for the default):

```sh
docker compose -f tests/docker-compose.yml exec ollama ollama pull llama3.2:3b
```

### Model from Hugging Face

**Does not run yet (December 2026):** the download works, but Ollama fails with `unknown model architecture: 'dory2'`. Support is still pending in llama.cpp.

Download (first time only) and chat with NVIDIA Nemotron Labs Dory 2.0 4B:

```sh
docker compose -f tests/docker-compose.yml exec ollama ollama run hf.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF:BF16
```

Type `/bye` to leave the chat. To use it from code, set `OLLAMA_MODEL=hf.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF:BF16`.

## Settings

| Name                     | Default                  | Used by                        |
| ------------------------ | ------------------------ | ------------------------------ |
| `OLLAMA_PORT`            | `11434`                  | compose (port on your machine) |
| `OLLAMA_MODEL`           | `llama3.2:3b`            | code that calls the model      |
| `OLLAMA_URL`             | `http://localhost:11434` | code that calls the model      |
| `OLLAMA_TIMEOUT_SECONDS` | `120`                    | code that calls the model      |

The stack in `model/` uses port 11434 too. To run both at once:

```sh
OLLAMA_PORT=11435 docker compose -f tests/docker-compose.yml up -d
```

Then set `OLLAMA_URL=http://localhost:11435`.
