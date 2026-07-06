import pytest

from app.services.chunking import chunk_text, _ENCODING

SAMPLE_TEXT = "The quick brown fox jumps over the lazy dog. " * 200  # well over 500 tokens


def test_returns_list_of_chunks():
    chunks = chunk_text(SAMPLE_TEXT, chunk_size=500, overlap=50)
    assert isinstance(chunks, list)
    assert all(isinstance(c, str) for c in chunks)
    assert len(chunks) > 1


def test_expected_chunk_count_and_boundaries():
    token_count = len(_ENCODING.encode(SAMPLE_TEXT))
    chunk_size, overlap = 500, 50
    step = chunk_size - overlap
    expected_count = 1 + max(0, -(-(token_count - chunk_size) // step))  # ceil division

    chunks = chunk_text(SAMPLE_TEXT, chunk_size=chunk_size, overlap=overlap)

    assert len(chunks) == expected_count
    assert len(_ENCODING.encode(chunks[0])) == chunk_size
    assert len(_ENCODING.encode(chunks[-1])) <= chunk_size


def test_overlap_is_configurable_and_chunks_actually_overlap():
    chunks_more_overlap = chunk_text(SAMPLE_TEXT, chunk_size=500, overlap=250)
    chunks_less_overlap = chunk_text(SAMPLE_TEXT, chunk_size=500, overlap=10)

    assert len(chunks_more_overlap) != len(chunks_less_overlap)

    first_tokens = _ENCODING.encode(chunks_more_overlap[0])
    second_tokens = _ENCODING.encode(chunks_more_overlap[1])
    overlap_tokens = first_tokens[-250:]
    assert second_tokens[:250] == overlap_tokens


def test_empty_text_returns_empty_list():
    assert chunk_text("", chunk_size=500, overlap=50) == []
    assert chunk_text("   \n  ", chunk_size=500, overlap=50) == []


def test_text_shorter_than_chunk_size_returns_single_chunk():
    short_text = "Just a short sentence."
    chunks = chunk_text(short_text, chunk_size=500, overlap=50)
    assert len(chunks) == 1
    assert chunks[0] == short_text


def test_overlap_must_be_smaller_than_chunk_size():
    with pytest.raises(ValueError):
        chunk_text(SAMPLE_TEXT, chunk_size=500, overlap=500)
    with pytest.raises(ValueError):
        chunk_text(SAMPLE_TEXT, chunk_size=500, overlap=600)


def test_chunk_size_must_be_positive():
    with pytest.raises(ValueError):
        chunk_text(SAMPLE_TEXT, chunk_size=0, overlap=0)
