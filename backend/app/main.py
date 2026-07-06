from fastapi import FastAPI

from app.routers import chat, ingest

app = FastAPI(title="RAG Doc Chat")
app.include_router(ingest.router)
app.include_router(chat.router)
