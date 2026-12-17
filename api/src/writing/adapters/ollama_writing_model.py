import json
from collections.abc import Sequence
import logging
import time

import httpx

from ..domain.errors import InvalidModelReply, ModelTimeout, ModelUnavailable
from ..ports.writing_model import Evaluation
from . import prompts

logger = logging.getLogger(__name__)


class OllamaWritingModel:
    """Talks to a local Ollama server. Replies are asked as JSON and parsed strictly."""

    def __init__(
        self, base_url: str, model: str, timeout_seconds: float, transport: httpx.BaseTransport | None = None
    ) -> None:
        self._model = model
        self._client = httpx.Client(base_url=base_url, timeout=timeout_seconds, transport=transport)

    @property
    def name(self) -> str:
        return self._model

    def generate_sentence(self, grammar: str) -> object:
        reply = self._chat(prompts.SENTENCE_SYSTEM, prompts.sentence_user(grammar))
        if "sentence" not in reply:
            raise InvalidModelReply("missing sentence")
        return reply["sentence"]

    def evaluate(
        self, grammar: str, sentence: str, answer: str, known_right_answers: Sequence[str] = ()
    ) -> Evaluation:
        reply = self._chat(prompts.EVALUATE_SYSTEM, prompts.evaluate_user(grammar, sentence, answer, known_right_answers))
        if "score" not in reply or "feedback" not in reply or "right_answer" not in reply:
            raise InvalidModelReply("missing score, feedback or right answer")
        return Evaluation(score=reply["score"], feedback=reply["feedback"], right_answer=reply["right_answer"])

    def _chat(self, system: str, user: str) -> dict:
        body = {
            "model": self._model,
            "stream": False,
            "format": "json",
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
        }
        started = time.monotonic()
        try:
            response = self._client.post("/api/chat", json=body)
            response.raise_for_status()
        except httpx.TimeoutException as error:
            logger.warning("ollama timeout model=%s after %.1fs", self._model, time.monotonic() - started)
            raise ModelTimeout("The model took too long to answer") from error
        except httpx.HTTPError as error:
            logger.warning("ollama error model=%s type=%s", self._model, type(error).__name__)
            raise ModelUnavailable("The model is not available") from error
        logger.info("ollama call model=%s duration=%.1fs", self._model, time.monotonic() - started)
        try:
            content = response.json()["message"]["content"]
            reply = json.loads(content)
        except (ValueError, KeyError, TypeError) as error:
            raise InvalidModelReply("The model reply is not valid JSON") from error
        if not isinstance(reply, dict):
            raise InvalidModelReply("The model reply is not a JSON object")
        return reply
