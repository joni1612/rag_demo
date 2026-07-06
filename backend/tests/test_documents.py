from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_get_document_returns_pdf_inline():
    response = client.get("/documents/sample.pdf")

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert "inline" in response.headers["content-disposition"]


def test_get_document_rejects_unknown_filename():
    response = client.get("/documents/not-a-real-doc.pdf")

    assert response.status_code == 404


def test_get_document_blocks_path_traversal():
    response = client.get("/documents/..%2F..%2Fetc%2Fpasswd")

    assert response.status_code == 404
