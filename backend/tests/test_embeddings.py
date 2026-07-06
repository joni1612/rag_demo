import pytest

from app.config import EMBEDDING_DIM, OPENAI_API_KEY
from app.services.embeddings import embed_text


@pytest.mark.skipif(not OPENAI_API_KEY, reason="OPENAI_API_KEY not set")
def test_embed_text_returns_vector_of_expected_length():
    vector = embed_text("hello world")

    assert isinstance(vector, list)
    assert len(vector) == EMBEDDING_DIM
    assert all(isinstance(x, float) for x in vector)
