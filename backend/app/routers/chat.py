import json
from collections.abc import Iterator

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.schemas.chat import ChatRequest, Citation
from app.services.llm import generate_answer_stream
from app.services.retrieval import build_prompt, retrieve_chunks

router = APIRouter()

SNIPPET_LENGTH = 200

# Separates the streamed answer text from the trailing citations payload. Uses the ASCII
# "record separator" control character since real answer text will never contain it.
CITATIONS_DELIMITER = "\x1eCITATIONS\x1e"


@router.post("/chat")
async def chat(request: ChatRequest) -> StreamingResponse:
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question must not be empty")

    chunks = retrieve_chunks(request.question)
    prompt = build_prompt(request.question, chunks)

    citations = [
        Citation(source=chunk.source, page=chunk.page, snippet=chunk.text[:SNIPPET_LENGTH]).model_dump()
        for chunk in chunks
    ]

    def stream() -> Iterator[str]:
        yield from generate_answer_stream(prompt)
        yield CITATIONS_DELIMITER + json.dumps(citations)

    return StreamingResponse(stream(), media_type="text/plain")
