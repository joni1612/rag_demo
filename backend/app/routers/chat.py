from fastapi import APIRouter, HTTPException

from app.schemas.chat import ChatRequest, ChatResponse, Citation
from app.services.llm import generate_answer
from app.services.retrieval import build_prompt, retrieve_chunks

router = APIRouter()

SNIPPET_LENGTH = 200


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question must not be empty")

    chunks = retrieve_chunks(request.question)
    prompt = build_prompt(request.question, chunks)
    answer = generate_answer(prompt)

    citations = [
        Citation(source=chunk.source, page=chunk.page, snippet=chunk.text[:SNIPPET_LENGTH])
        for chunk in chunks
    ]

    return ChatResponse(answer=answer, citations=citations)
