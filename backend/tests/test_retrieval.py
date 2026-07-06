import pytest

from app.config import OPENAI_API_KEY
from app.models.document import Chunk
from app.services.retrieval import build_prompt, retrieve_chunks


def test_build_prompt_includes_question_context_and_citation_instruction():
    chunks = [
        Chunk(text="Orbital roasts in 25kg batches.", source="sample.pdf", page=2, chunk_id="page2_chunk0"),
        Chunk(text="Orbital funds reforestation.", source="sample.pdf", page=3, chunk_id="page3_chunk0"),
    ]

    prompt = build_prompt("How does Orbital roast its coffee?", chunks)

    assert "How does Orbital roast its coffee?" in prompt
    assert "Orbital roasts in 25kg batches." in prompt
    assert "Orbital funds reforestation." in prompt
    assert "[Page 2]" in prompt
    assert "[Page 3]" in prompt
    assert "only" in prompt.lower()
    assert "cite" in prompt.lower() and "page" in prompt.lower()


@pytest.mark.skipif(not OPENAI_API_KEY, reason="OPENAI_API_KEY not set")
def test_retrieve_chunks_returns_top_k_with_metadata():
    chunks = retrieve_chunks("What are Orbital's environmental commitments?", top_k=5)

    assert isinstance(chunks, list)
    assert 0 < len(chunks) <= 5
    for chunk in chunks:
        assert isinstance(chunk, Chunk)
        assert chunk.text
        assert chunk.source
        assert chunk.page
        assert chunk.chunk_id

    assert chunks[0].page == 3
