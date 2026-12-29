from dataclasses import dataclass


@dataclass(frozen=True)
class TranslationScore:
    """How close one model translation was to the expected sentence (0 to 100)."""

    word: str
    kind: str
    level: str
    similarity: float
