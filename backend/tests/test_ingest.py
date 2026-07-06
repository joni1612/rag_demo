from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.config import OPENAI_API_KEY
from app.main import app

client = TestClient(app)

pytestmark = pytest.mark.skipif(not OPENAI_API_KEY, reason="OPENAI_API_KEY not set")


def test_ingest_valid_pdf_returns_success():
    pdf_bytes = Path("data/sample.pdf").read_bytes()

    response = client.post(
        "/ingest",
        files={"file": ("sample.pdf", pdf_bytes, "application/pdf")},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["filename"] == "sample.pdf"
    assert body["pages_processed"] > 0
    assert body["chunks_stored"] > 0
    assert "message" in body


def test_ingest_rejects_non_pdf_file():
    response = client.post(
        "/ingest",
        files={"file": ("notes.txt", b"just some text", "text/plain")},
    )

    assert response.status_code == 400
    assert "PDF" in response.json()["detail"]


def test_ingest_rejects_empty_file():
    response = client.post(
        "/ingest",
        files={"file": ("empty.pdf", b"", "application/pdf")},
    )

    assert response.status_code == 400
    assert "empty" in response.json()["detail"].lower()


def test_ingest_rejects_corrupt_pdf_without_crashing():
    corrupt_bytes = b"%PDF-1.4 this is not a real pdf structure, just garbage bytes"

    response = client.post(
        "/ingest",
        files={"file": ("corrupt.pdf", corrupt_bytes, "application/pdf")},
    )

    assert response.status_code == 422
    assert "pdf" in response.json()["detail"].lower()
