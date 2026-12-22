import json

import httpx
import pytest

from src.writing.adapters.ollama_writing_models import OllamaWritingModels
from src.writing.domain.errors import ModelNotAvailable, ModelTimeout, ModelUnavailable

TAGS = {
    "models": [
        {"name": "llama3.2:3b", "capabilities": ["completion", "tools"]},
        {"name": "nomic-embed-text:latest", "capabilities": ["embedding"]},
        {"name": "gemma4:12b", "capabilities": ["completion"]},
        {"name": "old:1b"},
    ]
}


def catalog(handler, default="llama3.2:3b"):
    return OllamaWritingModels("http://ollama.test", default, 5, transport=httpx.MockTransport(handler))


def tags(request):
    return httpx.Response(200, json=TAGS)


def test_offers_only_models_that_can_write_sorted():
    names, default = catalog(tags).available()

    assert names == ["gemma4:12b", "llama3.2:3b", "old:1b"] and default == "llama3.2:3b"


def test_gives_no_default_when_it_is_not_installed():
    assert catalog(tags, default="qwen").available()[1] is None


def test_a_default_without_a_tag_matches_latest():
    handler = lambda request: httpx.Response(200, json={"models": [{"name": "qwen:latest"}]})

    assert catalog(handler, default="qwen").available()[1] == "qwen:latest"


def test_select_calls_the_chosen_model():
    seen = []

    def handler(request):
        if request.url.path == "/api/tags":
            return tags(request)
        seen.append(json.loads(request.content)["model"])
        return httpx.Response(200, json={"message": {"content": '{"sentence": "Hola"}'}})

    catalog(handler).select("gemma4:12b").generate_sentence("past")

    assert seen == ["gemma4:12b"]


def test_select_without_a_name_does_no_request():
    def forbidden(request):
        raise AssertionError("no request expected")

    assert catalog(forbidden).select(None).name == "llama3.2:3b"


def test_select_rejects_a_model_that_is_not_enabled():
    with pytest.raises(ModelNotAvailable):
        catalog(tags).select("nomic-embed-text:latest")


@pytest.mark.parametrize(
    "failure, expected", [(httpx.ConnectError("refused"), ModelUnavailable), (httpx.ReadTimeout("slow"), ModelTimeout)]
)
def test_reports_ollama_down_or_slow(failure, expected):
    def handler(request):
        raise failure

    with pytest.raises(expected):
        catalog(handler).available()


@pytest.mark.parametrize("response", [httpx.Response(500), httpx.Response(200, text="no"), httpx.Response(200, json=[1])])
def test_an_unusable_list_is_unavailable(response):
    with pytest.raises(ModelUnavailable):
        catalog(lambda request: response).available()
