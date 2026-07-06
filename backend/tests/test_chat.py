import pytest
from fastapi.testclient import TestClient

from app.config import ANTHROPIC_API_KEY, OPENAI_API_KEY
from app.main import app

client = TestClient(app)

pytestmark = pytest.mark.skipif(
    not OPENAI_API_KEY or not ANTHROPIC_API_KEY, reason="OPENAI_API_KEY/ANTHROPIC_API_KEY not set"
)


def test_chat_returns_answer_and_citations():
    response = client.post(
        "/chat",
        json={"question": "What are Orbital Coffee Roasters' sustainability initiatives?"},
    )

    assert response.status_code == 200
    body = response.json()
    assert isinstance(body["answer"], str) and len(body["answer"]) > 0
    assert len(body["citations"]) > 0
    for citation in body["citations"]:
        assert citation["source"]
        assert citation["page"]
        assert citation["snippet"]


def test_chat_rejects_empty_question():
    response = client.post("/chat", json={"question": "   "})

    assert response.status_code == 400
