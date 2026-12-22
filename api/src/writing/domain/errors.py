class InvalidGrammar(ValueError):
    pass


class InvalidAnswer(ValueError):
    pass


class InvalidScore(ValueError):
    pass


class InvalidFeedback(ValueError):
    pass


class InvalidRightAnswer(ValueError):
    pass


class InvalidSentence(ValueError):
    pass


class SessionNotFound(Exception):
    pass


class SentenceNotFound(Exception):
    pass


class ModelNotAvailable(Exception):
    """The learner asked for a model that is not enabled."""


class ModelError(Exception):
    """A failure of the AI model. `session_id` is set when a session already exists, so the caller can retry."""

    def __init__(self, message: str = "") -> None:
        super().__init__(message)
        self.session_id: int | None = None


class ModelUnavailable(ModelError):
    pass


class ModelTimeout(ModelError):
    pass


class InvalidModelReply(ModelError):
    pass
