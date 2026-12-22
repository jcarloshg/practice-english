from ..ports.writing_models import WritingModels


class ListModels:
    """The models the learner can choose to practice with."""

    def __init__(self, models: WritingModels) -> None:
        self._models = models

    def execute(self) -> tuple[list[str], str | None]:
        return self._models.available()
