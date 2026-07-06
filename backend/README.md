# RAG Doc Chat — Backend

FastAPI backend for the RAG Doc Chat portfolio project: upload a PDF, chat with it, get grounded answers with citations. See `docs/rag-doc-chat-architecture.md` for the full architecture and `docs/rag-doc-chat-tickets.md` for the build log.

## Prerequisites

- Docker + Docker Compose
- An OpenAI API key (embeddings) and an Anthropic API key (Claude)

## Setup

1. Copy `.env.example` to `.env` and fill in `OPENAI_API_KEY` and `ANTHROPIC_API_KEY`
2. `docker compose up --build`

This starts two containers:
- `qdrant` — the vector database (REST API on `6333`)
- `backend` — the FastAPI app (on `8000`)

No local Python/venv setup is required to run the API this way — everything runs inside the containers.

## API

### `POST /ingest`

Upload a PDF to chunk, embed, and store in Qdrant.

**curl**
```bash
curl -X POST http://localhost:8000/ingest \
  -F "file=@data/sample.pdf"
```

**Postman**
1. Method `POST`, URL `http://localhost:8000/ingest`
2. Body tab → `form-data` → add key `file`, change its type from "Text" to **File**, choose a PDF

**Response**
```json
{
  "filename": "sample.pdf",
  "pages_processed": 4,
  "chunks_stored": 4,
  "message": "Ingested 'sample.pdf': 4 pages, 4 chunks stored."
}
```

### `POST /chat`

Ask a question about ingested documents; get a grounded, cited answer back.

**curl**
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "What are Orbital Coffee Roasters'\''s sustainability initiatives?"}'
```

**Postman**
1. Method `POST`, URL `http://localhost:8000/chat`
2. Body tab → `raw` → set the type dropdown to **JSON**
3. Body: `{"question": "..."}`

**Response**
```json
{
  "answer": "...",
  "citations": [
    {"source": "sample.pdf", "page": 3, "snippet": "..."}
  ]
}
```

## Interactive API docs

FastAPI auto-generates Swagger UI at `http://localhost:8000/docs` — you can try both endpoints directly from the browser without curl or Postman.
