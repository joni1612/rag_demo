from fastapi import UploadFile
from pydantic import BaseModel, ConfigDict


class IngestRequest(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    file: UploadFile


class IngestResponse(BaseModel):
    filename: str
    pages_processed: int
    chunks_stored: int
    message: str
