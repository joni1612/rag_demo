# RAG Doc Chat

A portfolio project demonstrating retrieval-augmented generation (RAG): ask questions about a small set of pre-loaded documents and get answers grounded in the source material, with citations that link straight to the cited page.

Ask "what is scaled dot-product attention?" and get an answer sourced from the original Transformer paper, with a clickable citation that opens the PDF at the exact page. Ask something the documents don't cover and the app says so — it never fabricates an answer from missing context.

## What's here

- **Backend**: Python / FastAPI RAG pipeline — chunking, embeddings, vector search, and a streaming Claude integration, wrapped in a small HTTP API
- **Frontend**: React (Vite) + Tailwind chat UI — token-by-token streaming, page-anchored citations, no upload UI (documents are pre-loaded, not user-supplied)
- **Docs**: [`backend/docs/rag-doc-chat-architecture.md`](backend/docs/rag-doc-chat-architecture.md) (design + stack) and [`backend/docs/rag-doc-chat-tickets.md`](backend/docs/rag-doc-chat-tickets.md) (the full ticket-by-ticket build log — every acceptance criterion checked off against a real, live-verified run, not just "looks right")

## Demo

Not currently deployed to a public URL — see **Local setup** below to run it yourself. The pre-loaded documents are:

- ["Attention Is All You Need"](https://arxiv.org/abs/1706.03762) — the original Transformer paper
- Apple's 2025 10-K filing

## How it works

```
[User asks a question]
  → embed the question (OpenAI text-embedding-3-small)
  → vector search Qdrant for the top-k most relevant chunks
  → build a prompt: "answer using only this context, cite the page"
  → stream the answer from Claude, token by token
  → render citations as links that open the source PDF at the cited page
```

If retrieval finds nothing relevant, the app skips the LLM call entirely and returns a clearly-styled "couldn't find an answer" message — grounded answers only, never a guess dressed up as one.

## Tech stack

| Layer | Choice |
|---|---|
| Backend | Python (FastAPI) |
| Vector DB | Qdrant (Qdrant Cloud) |
| Embeddings | OpenAI `text-embedding-3-small` |
| LLM | Anthropic Claude, streamed |
| Frontend | React (Vite) + Tailwind |
| Testing | pytest (backend), Playwright (frontend e2e) |
| Backend runtime | Docker |

## Project structure

```
.
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entrypoint, mounts routers + CORS
│   │   ├── config.py             # settings from env — nothing hardcoded
│   │   ├── routers/              # /chat, /ingest, /documents
│   │   ├── schemas/               # Pydantic request/response models
│   │   ├── services/              # chunking, embeddings, retrieval, llm, ingestion
│   │   └── database/               # Qdrant connection (local docker or Qdrant Cloud)
│   ├── data/                      # pre-loaded demo PDFs
│   ├── scripts/                    # ingestion + demo scripts
│   ├── tests/                       # pytest suite
│   └── docs/                        # architecture + ticket-by-ticket build log
├── frontend/
│   ├── src/
│   │   ├── App.tsx                  # page layout
│   │   ├── api.ts                    # backend API client (streaming fetch, etc.)
│   │   └── components/                # ChatWindow, SourceCitation, AboutSection
│   └── e2e/                            # Playwright tests
└── README.md                            # you are here
```

## Local setup

Requires Docker, Node.js, and API keys for OpenAI and Anthropic.

**Backend:**
```bash
cd backend
cp .env.example .env   # fill in OPENAI_API_KEY, ANTHROPIC_API_KEY, and either
                        # QDRANT_HOST/QDRANT_PORT (local) or QDRANT_URL/QDRANT_API_KEY (Qdrant Cloud)
docker compose up --build
```
Full details, curl/Postman examples, and how to (re-)ingest the demo documents: [`backend/README.md`](backend/README.md).

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Serves at `http://localhost:5173`. Testing details, including how to run Playwright for ad-hoc visual verification: [`frontend/README.md`](frontend/README.md).

## Testing

```bash
# backend
cd backend && source venv/bin/activate && pytest tests/ -v

# frontend e2e (requires the backend + a populated Qdrant collection)
cd frontend && npx playwright test
```

## Why these choices

A few decisions worth knowing about before reading the code — the full reasoning for each lives in the architecture doc and ticket log linked above:

- **Streaming over a custom delimiter, not SSE.** `/chat` streams raw text chunks followed by a control-character-delimited JSON payload (citations + a "no relevant chunks" flag), read on the frontend via a `ReadableStream` reader. Simpler than full SSE framing for a POST-based single response, and avoids `EventSource`'s GET-only limitation.
- **UUID point IDs in Qdrant**, not sequential integers — lets multiple documents (and re-ingests) coexist in one collection without silently overwriting each other's chunks.
- **PDF citations are allowlisted, not path-sanitized.** `GET /documents/{filename}` only serves an explicit, small set of known filenames rather than trying to sanitize an arbitrary client-supplied path — simpler and safer for a fixed, small document set.
- **No upload UI.** Documents are ingested once via a script directly into Qdrant, not through the API — the public-facing app is intentionally read-only.
