"""Split raw document text into overlapping token-sized chunks for embedding."""

import tiktoken

_ENCODING = tiktoken.get_encoding("cl100k_base")


def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> list[str]:
    if chunk_size <= 0:
        raise ValueError("chunk_size must be positive")
    if overlap >= chunk_size:
        raise ValueError("overlap must be smaller than chunk_size")

    if not text.strip():
        return []

    tokens = _ENCODING.encode(text)
    step = chunk_size - overlap

    chunks = []
    for start in range(0, len(tokens), step):
        window = tokens[start : start + chunk_size]
        chunks.append(_ENCODING.decode(window))
        if start + chunk_size >= len(tokens):
            break

    return chunks
