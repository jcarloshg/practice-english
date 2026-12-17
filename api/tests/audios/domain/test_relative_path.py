import pytest

from src.audios.domain.errors import InvalidRelativePath
from src.audios.domain.relative_path import RelativePath


def test_rejects_absolute_path():
    with pytest.raises(InvalidRelativePath):
        RelativePath("/etc/a.mp3")


def test_rejects_parent_traversal():
    with pytest.raises(InvalidRelativePath):
        RelativePath("../a.mp3")


def test_rejects_empty_path():
    with pytest.raises(InvalidRelativePath):
        RelativePath("  ")


def test_normalizes_separators():
    assert RelativePath("sub\\a.mp3").value == "sub/a.mp3"
