from typing import Protocol

from .writing_model import WritingModel


class WritingModels(Protocol):
    """The models the learner can choose from."""

    def select(self, name: str | None) -> WritingModel:
        """The named model, or the default one without any I/O when `name` is None.

        Raises ModelNotAvailable, ModelUnavailable or ModelTimeout."""
        ...

    def available(self) -> tuple[list[str], str | None]:
        """The enabled model names and the default one (None when it is not enabled).

        Raises ModelUnavailable or ModelTimeout."""
        ...
