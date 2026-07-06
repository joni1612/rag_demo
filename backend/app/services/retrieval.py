"""Embed a query, search Qdrant for relevant chunks, build the grounded-answer prompt."""

from app.config import QDRANT_COLLECTION_NAME
from app.database.qdrant_client import get_client
from app.models.document import Chunk
from app.services.embeddings import embed_text

PROMPT_TEMPLATE = """Answer the question using only the information in the context below. \
If the answer cannot be found in the context, say you don't know. \
Cite the page number(s) of the source(s) you used in your answer.

Context:
{context}

Question: {question}

Answer:"""


def retrieve_chunks(query: str, top_k: int = 5) -> list[Chunk]:
    query_vector = embed_text(query)
    client = get_client()
    response = client.query_points(
        collection_name=QDRANT_COLLECTION_NAME,
        query=query_vector,
        limit=top_k,
    )

    return [
        Chunk(
            text=point.payload["text"],
            source=point.payload["source"],
            page=point.payload["page"],
            chunk_id=point.payload["chunk_id"],
        )
        for point in response.points
    ]


def build_prompt(question: str, chunks: list[Chunk]) -> str:
    context = "\n\n".join(f"[Page {chunk.page}] {chunk.text}" for chunk in chunks)
    return PROMPT_TEMPLATE.format(context=context, question=question)
