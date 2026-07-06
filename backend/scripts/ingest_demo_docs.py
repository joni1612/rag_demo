"""Ingest the curated public-demo document set into Qdrant.

Note: this adds to whatever is already in the collection rather than clearing it first -
wiping the collection is a destructive action on a shared cloud data store and needs
explicit sign-off (see docs/rag-doc-chat-tickets.md ticket 19 notes).
"""

from pathlib import Path

from app.services.ingestion import ingest_pdf_bytes

DATA_DIR = Path("data")
DEMO_DOCS = ["attention.pdf", "apple-10k-2025.pdf"]


def main() -> None:
    for filename in DEMO_DOCS:
        file_bytes = (DATA_DIR / filename).read_bytes()
        result = ingest_pdf_bytes(file_bytes, source=filename)
        print(result.message)


if __name__ == "__main__":
    main()
