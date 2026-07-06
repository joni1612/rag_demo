from typing import Annotated

from fastapi import APIRouter, Form, HTTPException

from app.schemas.ingest import IngestRequest, IngestResponse
from app.services.ingestion import ingest_pdf_bytes

router = APIRouter()


@router.post("/ingest", response_model=IngestResponse)
async def ingest_document(data: Annotated[IngestRequest, Form()]) -> IngestResponse:
    file = data.file
    is_pdf = file.content_type == "application/pdf" or (file.filename or "").lower().endswith(".pdf")
    if not is_pdf:
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    try:
        return ingest_pdf_bytes(file_bytes, source=file.filename)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
