"""Hardcoded ingestion: read sample.pdf and delegate to the shared ingestion service."""

from pathlib import Path

from app.schemas.ingest import IngestResponse
from app.services.ingestion import ingest_pdf_bytes

PDF_PATH = "data/sample.pdf"


def ingest_pdf(pdf_path: str = PDF_PATH) -> IngestResponse:
    source = Path(pdf_path).name
    file_bytes = Path(pdf_path).read_bytes()

    result = ingest_pdf_bytes(file_bytes, source=source)
    print(result.message)
    return result


def main() -> None:
    ingest_pdf()


if __name__ == "__main__":
    main()
