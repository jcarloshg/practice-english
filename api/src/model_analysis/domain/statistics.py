"""The statistics of tests/src/analyse.py: median and sample standard deviation of "similarity"."""

import statistics
from collections.abc import Callable
from dataclasses import dataclass

LEVELS = ["easy", "medium", "hard"]


@dataclass(frozen=True)
class TranslationScore:
    word: str
    kind: str
    level: str
    similarity: float


@dataclass(frozen=True)
class Stats:
    name: str
    count: int  # sentences in the group
    median: float
    std: float | None  # None with a single score


@dataclass(frozen=True)
class LevelScore:
    level: str
    similarity: float


@dataclass(frozen=True)
class Analysis:
    total: int
    overall: Stats
    by_level: list[Stats]  # easy, medium, hard
    by_type: list[Stats]  # highest median first
    by_word: list[Stats]  # highest median first
    level_scores: list[LevelScore]  # every sentence with a known level: easy, medium, hard


class NoScores(Exception):
    pass


def _stats(name: str, values: list[float]) -> Stats:
    return Stats(name, len(values), statistics.median(values), statistics.stdev(values) if len(values) > 1 else None)


def _group(scores: list[TranslationScore], key: Callable[[TranslationScore], str]) -> list[Stats]:
    groups: dict[str, list[float]] = {}
    for score in scores:
        if key(score):
            groups.setdefault(key(score), []).append(score.similarity)
    return [_stats(name, values) for name, values in groups.items()]


def _by_median(stats: list[Stats]) -> list[Stats]:
    return sorted(stats, key=lambda s: (-s.median, s.name))


def analyse(scores: list[TranslationScore]) -> Analysis:
    if not scores:
        raise NoScores
    levels = {s.name: s for s in _group(scores, lambda s: s.level)}
    return Analysis(
        total=len(scores),
        overall=_stats("all sentences", [s.similarity for s in scores]),
        by_level=[levels[level] for level in LEVELS if level in levels],
        by_type=_by_median(_group(scores, lambda s: s.kind)),
        by_word=_by_median(_group(scores, lambda s: s.word)),
        level_scores=[LevelScore(level, s.similarity) for level in LEVELS for s in scores if s.level == level],
    )
