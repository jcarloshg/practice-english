import logging

import httpx

from ..domain.errors import ModelNotAvailable, ModelTimeout, ModelUnavailable
from .ollama_writing_model import OllamaWritingModel

logger = logging.getLogger(__name__)

LIST_TIMEOUT_SECONDS = 5.0


class OllamaWritingModels:
    """The enabled models are the ones installed in Ollama that can write text (ADR-002)."""

    def __init__(
        self, base_url: str, default: str, timeout_seconds: float, transport: httpx.BaseTransport | None = None
    ) -> None:
        self._base_url = base_url
        self._default = default
        self._timeout_seconds = timeout_seconds
        self._transport = transport
        self._client = httpx.Client(base_url=base_url, timeout=LIST_TIMEOUT_SECONDS, transport=transport)
        self._models: dict[str, OllamaWritingModel] = {}

    def select(self, name: str | None) -> OllamaWritingModel:
        if name is None:
            return self._model(self._default)
        if name not in self._installed():
            raise ModelNotAvailable(name)
        return self._model(name)

    def available(self) -> tuple[list[str], str | None]:
        names = self._installed()
        # Ollama lists a model pulled without a tag as "<name>:latest".
        candidates = (self._default, f"{self._default}:latest")
        return names, next((name for name in candidates if name in names), None)

    def _model(self, name: str) -> OllamaWritingModel:
        if name not in self._models:
            self._models[name] = OllamaWritingModel(self._base_url, name, self._timeout_seconds, self._transport)
        return self._models[name]

    def _installed(self) -> list[str]:
        try:
            response = self._client.get("/api/tags")
            response.raise_for_status()
            entries = response.json()["models"]
            # Older Ollama versions send no capabilities: those entries count as able to write.
            return sorted(e["name"] for e in entries if "completion" in e.get("capabilities", ["completion"]))
        except httpx.TimeoutException as error:
            logger.warning("ollama list timeout")
            raise ModelTimeout("The model took too long to answer") from error
        except (httpx.HTTPError, ValueError, KeyError, TypeError, AttributeError) as error:
            logger.warning("ollama list error type=%s", type(error).__name__)
            raise ModelUnavailable("The model is not available") from error
