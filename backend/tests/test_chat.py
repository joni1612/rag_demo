import json

import pytest
from fastapi.testclient import TestClient

from app.config import ANTHROPIC_API_KEY, OPENAI_API_KEY
from app.main import app
from app.routers.chat import CITATIONS_DELIMITER, NO_RELEVANT_CHUNKS_MESSAGE

client = TestClient(app)

pytestmark = pytest.mark.skipif(
    not OPENAI_API_KEY or not ANTHROPIC_API_KEY, reason="OPENAI_API_KEY/ANTHROPIC_API_KEY not set"
)


def test_chat_streams_answer_and_citations():
    response = client.post(
        "/chat",
        json={"question": "What are Orbital Coffee Roasters' sustainability initiatives?"},
    )

    assert response.status_code == 200
    assert CITATIONS_DELIMITER in response.text

    answer, _, trailer_json = response.text.partition(CITATIONS_DELIMITER)
    trailer = json.loads(trailer_json)

    assert len(answer) > 0
    assert trailer["no_relevant_chunks"] is False
    assert len(trailer["citations"]) > 0
    for citation in trailer["citations"]:
        assert citation["source"]
        assert citation["page"]
        assert citation["snippet"]


def test_chat_rejects_empty_question():
    response = client.post("/chat", json={"question": "   "})

    assert response.status_code == 400


def test_chat_returns_fallback_when_no_relevant_chunks_found(monkeypatch):
    monkeypatch.setattr("app.routers.chat.retrieve_chunks", lambda question, top_k=5: [])

    def _fail_if_called(prompt):
        raise AssertionError("generate_answer_stream should not be called when there are no chunks")

    monkeypatch.setattr("app.routers.chat.generate_answer_stream", _fail_if_called)

    response = client.post("/chat", json={"question": "Anything"})

    assert response.status_code == 200
    answer, _, trailer_json = response.text.partition(CITATIONS_DELIMITER)
    trailer = json.loads(trailer_json)

    assert answer == NO_RELEVANT_CHUNKS_MESSAGE
    assert trailer["no_relevant_chunks"] is True
    assert trailer["citations"] == []
