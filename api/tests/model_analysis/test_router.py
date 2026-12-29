from fastapi import FastAPI
from fastapi.testclient import TestClient

from src.model_analysis.adapters.router import create_model_analysis_router

HEADER = "word,type_02,category,similarity\n"


def post(content: str):
    app = FastAPI()
    app.include_router(create_model_analysis_router())
    return TestClient(app).post("/model-analysis", files={"file": ("words.csv", content.encode(), "text/csv")})


def test_returns_median_and_sample_standard_deviation():
    # Arrange
    rows = "always,Frequency,hard,80\nalways,Frequency,easy,100\nnever,Time,easy,90\nnever,Time,easy,\n"
    # Act
    body = post(HEADER + rows).json()
    # Assert
    assert body["total"] == 3
    assert body["overall"] == {"name": "all sentences", "count": 3, "median": 90, "std": 10}
    assert [(s["name"], s["count"]) for s in body["by_level"]] == [("easy", 2), ("hard", 1)]
    assert [(s["name"], s["median"], s["std"]) for s in body["by_type"]][1] == ("Time", 90, None)
    assert [s["name"] for s in body["by_word"]] == ["always", "never"]
    assert [(s["level"], s["similarity"]) for s in body["level_scores"]] == [("easy", 100), ("easy", 90), ("hard", 80)]


def test_rejects_unusable_files():
    # Arrange
    cases = ["word,similarity\na,1\n", HEADER, HEADER + "a,b,easy,abc\n", HEADER + "a,b,easy,nan\n"]
    # Act / Assert
    for content in cases:
        response = post(content)
        assert response.status_code == 422
        assert response.json()["message"]
