# RAG Doc Chat — Architecture & Development Flow

A portfolio project demonstrating retrieval-augmented generation (RAG): upload documents, ask questions, get answers grounded in the source material with citations.

## Goal

Build a working "chat with your docs" app that showcases:
- Backend RAG pipeline (Python/FastAPI)
- Vector search (Qdrant)
- LLM integration with citations (Claude API)
- Frontend chat interface (React)
- Deployed, live demo — not just code on GitHub

---

## Stack

| Layer          | Choice                                   | Why |
|----------------|-------------------------------------------|-----|
| Backend        | Python (FastAPI)                          | Clean async support, great for AI/ML-adjacent work |
| Vector DB      | Qdrant                                    | Free, open-source; self-hosted via Docker for local dev, managed Qdrant Cloud cluster in production |
| Embeddings     | OpenAI `text-embedding-3-small` or Voyage AI | Cheap, good enough for a portfolio demo |
| LLM            | Anthropic Claude API                      | Strong at citation/grounded-answer tasks |
| Frontend       | React (Vite) + Tailwind                   | Fast to build a clean chat UI; a pure client-side SPA with no server features needed — `vite build` output deploys straight to S3, no framework overhead for a demo that won't scale beyond this |
| Backend runtime | Docker (containerized FastAPI app)       | Same image runs locally and in prod — no "works on my machine" |
| Deployment     | AWS EC2 + API Gateway (backend) + AWS S3 + CloudFront (frontend) + Qdrant Cloud (vector DB) | All-AWS stack; API Gateway gives HTTPS, throttling, and API keys in front of EC2 without backend code changes |

---

## Architecture

```
[PDF/doc upload]
   → FastAPI /ingest endpoint
   → split into chunks (~500 tokens, overlap ~50)
   → embed each chunk
   → store in Qdrant with metadata (source, page, chunk_id)

[User asks question]
   → FastAPI /chat endpoint
   → embed the question
   → vector search Qdrant → top 4-5 relevant chunks
   → build prompt: "Answer using only this context: {chunks}. Cite source page."
   → call Claude API → stream response back
   → React renders answer + clickable citations
```

## File Structure

```
rag-doc-chat/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entrypoint, mounts routers
│   │   ├── config.py             # settings (API keys, Qdrant host, etc.)
│   │   ├── routers/
│   │   │   ├── ingest.py         # POST /ingest endpoint
│   │   │   └── chat.py           # POST /chat endpoint
│   │   ├── schemas/
│   │   │   ├── ingest.py         # request/response models for ingest
│   │   │   └── chat.py           # request/response models for chat
│   │   ├── services/
│   │   │   ├── chunking.py       # text splitting logic
│   │   │   ├── embeddings.py     # embedding generation
│   │   │   ├── retrieval.py      # vector search + prompt building
│   │   │   └── llm.py            # Claude API call wrapper
│   │   ├── database/
│   │   │   └── qdrant_client.py  # Qdrant connection + collection setup
│   │   └── models/
│   │       └── document.py       # internal data models (chunk, source metadata)
│   ├── tests/
│   │   ├── test_ingest.py
│   │   └── test_chat.py
│   ├── requirements.txt
│   ├── Dockerfile                # builds the backend image (same one used in prod)
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── main.tsx               # React entry point
│   │   ├── App.tsx                # chat UI (calls the API Gateway URL directly — pure client-side SPA)
│   │   └── components/
│   │       ├── ChatWindow.tsx
│   │       └── SourceCitation.tsx
│   ├── index.html
│   └── vite.config.ts
└── docker-compose.yml            # spins up Qdrant + backend locally
```

**Layer responsibilities:**
- `routers/` — HTTP concerns only: validate input, call a service, return a response
- `schemas/` — Pydantic models for API request/response shapes
- `services/` — business logic (chunking, embedding, retrieval, LLM calls); unit-testable, reusable outside the API
- `database/` — connection + low-level DB ops, isolated so the vector DB could be swapped later
- `models/` — internal data structures not exposed directly over the API

---

## Development Flow

### Phase 1 — Core pipeline (get it working end-to-end, ugly is fine)
1. `docker-compose up` — run Qdrant locally, confirm you can push/query a test vector
2. Build `services/chunking.py` + `services/embeddings.py` — hardcode one PDF, confirm chunks are embedded and stored in Qdrant with metadata
3. Build `services/retrieval.py` + `services/llm.py` — hardcode a question, confirm retrieval + Claude answer works end-to-end in the terminal (no API yet)

**Checkpoint:** you can run a script that ingests a PDF and answers a question about it, all from the command line.

### Phase 2 — Wrap it in an API
4. Build `routers/ingest.py` and `schemas/ingest.py` — expose `/ingest` as a real endpoint, test with a sample file via curl/Postman
5. Build `routers/chat.py` and `schemas/chat.py` — expose `/chat`, test with a sample question
6. Write `backend/Dockerfile`, add a `backend` service to `docker-compose.yml` alongside Qdrant — `docker-compose up` should now bring up the whole backend with one command

**Checkpoint:** you can hit your API from Postman and get a grounded answer back — running entirely via `docker-compose up`, not a local Python venv.

### Phase 3 — Frontend
7. Scaffold Vite + React app, build `ChatWindow.tsx` — simple input + message list, calling `/chat`
8. Build file upload UI — calls `/ingest`, shows upload progress/confirmation
9. Add `SourceCitation.tsx` — display page number + snippet next to each answer

**Checkpoint:** you can upload a PDF and chat with it through the browser (backend still running via `docker-compose up`).

### Phase 4 — Polish & deploy
10. Add streaming responses (Claude API supports this) so answers appear token-by-token
11. Add basic error handling (bad file type, empty doc, no relevant chunks found)
12. Ingest a small, fixed set of real demo PDFs (currently: "Attention Is All You Need" and Apple's 10-K) directly into Qdrant Cloud via a script, then remove the upload UI entirely — the public demo is ask-only, not upload-your-own-file
13. Add a PDF viewer: serve the demo PDFs from the backend and make each citation a clickable link that opens the source PDF jumped to the cited page
14. Add an "About this project" section to the chat page explaining the app's scope and which documents are loaded
15. Deploy backend: provision an EC2 instance, run the same Docker image via `docker-compose`, pointed at the already-provisioned Qdrant Cloud cluster, and put API Gateway in front for a public HTTPS endpoint. Build the frontend (`vite build`) and deploy the static assets to S3 + CloudFront, pointed at the API Gateway URL.

**Checkpoint:** a live, public link anyone can click and try — this is the actual deliverable.

---

## Stretch Goals (only after the core works)

- Support multiple documents per session, filter citations by source
- Add conversation memory (follow-up questions referencing earlier answers)
- Swap in a second vector DB (Pinecone) behind the same `database/` interface to show adaptability
- Add a "confidence" indicator when retrieved chunks have low similarity scores

---

## Time Estimate

- Phase 1–2 (working core + API): one focused weekend
- Phase 3 (frontend): 2–3 evenings
- Phase 4 (polish + deploy): 2–3 evenings

Total: roughly 1–2 weeks part-time to a demoable, deployed project.
