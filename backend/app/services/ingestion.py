"""Orchestrates ingestion: extract PDF text, chunk per page, embed, store in Qdrant."""

import io
import uuid

from pypdf import PdfReader
from qdrant_client.http import models as qmodels

from app.config import QDRANT_COLLECTION_NAME
from app.database.qdrant_client import ensure_collection, get_client
from app.schemas.ingest import IngestResponse
from app.services.chunking import chunk_text
from app.services.embeddings import embed_text


def ingest_pdf_bytes(file_bytes: bytes, source: str) -> IngestResponse:
    reader = PdfReader(io.BytesIO(file_bytes))

    if len(reader.pages) == 0:
        raise ValueError("PDF has no pages")

    points = []
    total_chunks = 0

    for page_number, page in enumerate(reader.pages, start=1):
        page_text = page.extract_text() or ""
        chunks = chunk_text(page_text)

        for i, chunk in enumerate(chunks):
            vector = embed_text(chunk)
            points.append(
                qmodels.PointStruct(
                    id=str(uuid.uuid4()),
                    vector=vector,
                    payload={
                        "source": source,
                        "page": page_number,
                        "chunk_id": f"page{page_number}_chunk{i}",
                        "text": chunk,
                    },
                )
            )
            total_chunks += 1

    if total_chunks == 0:
        raise ValueError("No extractable text found in PDF")

    client = get_client()
    ensure_collection(client)
    client.upsert(collection_name=QDRANT_COLLECTION_NAME, points=points)

    return IngestResponse(
        filename=source,
        pages_processed=len(reader.pages),
        chunks_stored=total_chunks,
        message=f"Ingested '{source}': {len(reader.pages)} pages, {total_chunks} chunks stored.",
    )
