import pytest

from app.config import ANTHROPIC_API_KEY
from app.services.llm import generate_answer


@pytest.mark.skipif(not ANTHROPIC_API_KEY, reason="ANTHROPIC_API_KEY not set")
def test_generate_answer_returns_text():
    answer = generate_answer("Reply with the single word: pong")

    assert isinstance(answer, str)
    assert len(answer) > 0
