from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

router = APIRouter()

DATA_DIR = Path("data")

# Explicit allowlist rather than sanitizing the path param - the demo dataset is a small,
# fixed set of files, so there's no reason to accept anything else.
ALLOWED_DOCUMENTS = {"attention.pdf", "apple-10k-2025.pdf", "sample.pdf"}


@router.get("/documents/{filename}")
async def get_document(filename: str) -> FileResponse:
    if filename not in ALLOWED_DOCUMENTS:
        raise HTTPException(status_code=404, detail="Document not found")

    file_path = DATA_DIR / filename
    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="Document not found")

    return FileResponse(
        file_path,
        media_type="application/pdf",
        filename=filename,
        content_disposition_type="inline",
    )
