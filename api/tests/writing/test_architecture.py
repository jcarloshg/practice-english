import ast
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "src" / "writing"
FORBIDDEN = {"fastapi", "pydantic", "sqlite3", "httpx", "starlette"}


def imported_modules(path: Path) -> set[str]:
    names = set()
    for node in ast.walk(ast.parse(path.read_text())):
        if isinstance(node, ast.Import):
            names |= {alias.name.split(".")[0] for alias in node.names}
        elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
            names.add(node.module.split(".")[0])
    return names


def test_domain_application_and_ports_import_no_framework_or_technology():
    files = [f for layer in ("domain", "application", "ports") for f in (ROOT / layer).glob("*.py")]

    offenders = {f.name: imported_modules(f) & FORBIDDEN for f in files if imported_modules(f) & FORBIDDEN}

    assert files and offenders == {}


def test_domain_and_application_do_not_import_adapters():
    files = [f for layer in ("domain", "application") for f in (ROOT / layer).glob("*.py")]

    offenders = [f.name for f in files if "adapters" in f.read_text().replace("# ", "")]

    assert offenders == []
