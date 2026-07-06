# RAG Doc Chat — Tickets

Labels: `phase-1-core-pipeline`, `phase-2-api`, `phase-3-frontend`, `phase-4-polish-deploy`, `checkpoint`

---

## Phase 1 — Core pipeline (terminal only, no API/UI yet)

### 1. Set up Qdrant locally via docker-compose
Write `docker-compose.yml` to run Qdrant locally. Confirm you can push and query a test vector via the Qdrant client or REST API.

**Acceptance criteria**
- [ ] `docker-compose up` starts Qdrant
- [ ] Able to create a collection
- [ ] Able to upsert and query a test vector

### 2. Implement chunking service
Build `backend/app/services/chunking.py`: split document text into ~500 token chunks with ~50 token overlap.

**Acceptance criteria**
- [x] Function takes raw text, returns list of chunks
- [x] Overlap is configurable
- [x] Unit test with a sample text confirms expected chunk count/boundaries

### 3. Implement embeddings service
Build `backend/app/services/embeddings.py` wrapping OpenAI `text-embedding-3-small` (or Voyage AI). Hardcode one PDF, confirm chunks are embedded and stored in Qdrant with metadata (source, page, chunk_id).

**Acceptance criteria**
- [x] Function takes a chunk, returns an embedding vector
- [x] One sample PDF fully ingested into Qdrant with metadata attached

### 4. Implement retrieval service
Build `backend/app/services/retrieval.py`: embed a query, vector search Qdrant for top 4-5 relevant chunks, build the grounded-answer prompt.

**Acceptance criteria**
- [x] Given a question string, returns top-k chunks with metadata
- [x] Prompt template enforces "answer using only this context" + cite page

### 5. Implement LLM service (Claude API wrapper)
Build `backend/app/services/llm.py`: call the Claude API with the retrieval prompt, return the answer.

**Acceptance criteria**
- [x] Function takes a prompt, returns Claude's response
- [x] API key read from config/env, not hardcoded

### 6. Checkpoint: end-to-end terminal script (ingest + answer)
Write a script that ingests one PDF and answers a hardcoded question about it, entirely from the command line — no API, no frontend yet. This is the Phase 1 checkpoint: if this works, the core pipeline is proven.

**Acceptance criteria**
- [x] `python scripts/demo.py` ingests a PDF and prints a grounded, cited answer

---

## Phase 2 — Wrap it in an API

### 7. Build /ingest endpoint
Build `backend/app/routers/ingest.py` and `backend/app/schemas/ingest.py`. Expose `POST /ingest` as a real FastAPI endpoint. Test with a sample file via curl/Postman.

**Acceptance criteria**
- [x] Endpoint accepts a file upload
- [x] Calls chunking + embeddings services, stores in Qdrant
- [x] Returns success/failure response with useful error messages

### 8. Build /chat endpoint
Build `backend/app/routers/chat.py` and `backend/app/schemas/chat.py`. Expose `POST /chat`, test with a sample question.

**Acceptance criteria**
- [x] Endpoint accepts a question string
- [x] Calls retrieval + llm services
- [x] Returns answer + source citations as JSON

### 9. Dockerize the backend
Write `backend/Dockerfile` and add a `backend` service to `docker-compose.yml` alongside Qdrant, so the whole backend (API + vector DB) runs with one command. This is the image that will later be deployed to AWS EC2, so keep it prod-shaped now — no dev-only hacks baked in.

**Acceptance criteria**
- [x] `backend/Dockerfile` builds a working image
- [x] `docker-compose up` starts both `backend` and Qdrant; `/chat` and `/ingest` reachable
- [x] Env vars (API keys, Qdrant host) passed in via `.env`/compose, not hardcoded in the image
- [x] `.dockerignore` excludes venvs, `__pycache__`, `.env`

### 10. Checkpoint: hit the API from Postman/curl
Confirm both `/ingest` and `/chat` work end-to-end when called externally (not just in-process) — running entirely via `docker-compose up`, not a local Python venv.

**Acceptance criteria**
- [x] curl/Postman collection documented in README or `docs/`
- [x] Ingest a real file, then get a grounded answer back via `/chat`
- [x] Confirmed working from a fresh `docker-compose up` (no leftover local venv state)

---

## Phase 3 — Frontend

### 11. Scaffold React (Vite) + Tailwind app
Create the `frontend/` app with Vite + React and Tailwind configured.

**Acceptance criteria**
- [x] `npm run dev` serves a blank starter page
- [x] Tailwind classes render correctly

### 12. Set up Playwright for testing and visual verification
Add Playwright to `frontend/` as a dev dependency, so the components built in the next few tickets can be verified with real headless-browser screenshots (not just build-artifact checks) and covered by automated e2e smoke tests going forward.

**Acceptance criteria**
- [x] `playwright` installed as a dev dependency; `npx playwright install chromium` completed
- [x] A basic smoke test (dev server loads, starter page renders) passes via `npx playwright test`
- [x] README documents how to run Playwright for ad-hoc visual verification (screenshot a running dev server) during frontend development

### 13. Build ChatWindow component
Build `frontend/src/components/ChatWindow.tsx`: simple input + message list, calling `/chat`.

**Acceptance criteria**
- [x] User can type a question and submit
- [x] Message list shows both user question and returned answer

### 14. Build file upload UI
Add upload UI that calls `/ingest`, shows upload progress/confirmation.

**Acceptance criteria**
- [x] User can select/drag a file
- [x] Upload progress indicator shown
- [x] Confirmation once ingestion succeeds (or error message if it fails)

### 15. Build SourceCitation component
Build `frontend/src/components/SourceCitation.tsx`: display page number + snippet next to each answer.

**Acceptance criteria**
- [x] Each answer shows its supporting source(s)
- [x] Citation includes page number and a short snippet

### 16. Checkpoint: upload a PDF and chat with it in the browser
End-to-end manual test: upload a real PDF through the UI, ask a question, get a cited answer back — all through the browser, no terminal/Postman needed. Backend still running via `docker-compose up`.

**Acceptance criteria**
- [x] Full flow works without touching curl/terminal

---

## Phase 4 — Polish & deploy

### 17. Add streaming responses
Use Claude API streaming so answers appear token-by-token in the UI instead of waiting for the full response.

**Acceptance criteria**
- [x] Backend streams tokens from Claude API
- [x] Frontend renders tokens as they arrive

### 18. Add error handling
Handle bad file type, empty doc, and no-relevant-chunks-found cases gracefully on both backend and frontend.

**Acceptance criteria**
- [x] Bad file type returns a clear 4xx error, shown in UI
- [x] Empty/unparseable doc handled without crashing
- [x] No relevant chunks found → UI shows a "couldn't find an answer" message instead of a hallucinated one

### 19. Ingest demo PDFs into Qdrant Cloud
Ingest the two real demo PDFs — `docs/attention.pdf` ("Attention Is All You Need") and `docs/_10-K-2025-As-Filed.pdf` (Apple's 10-K) — directly into the Qdrant Cloud collection via a script, not through the UI (which ticket 20 removes). `ingest_pdf_bytes` already assigns UUID point IDs per chunk (ticket 7), so both documents coexist in the same collection without collision, alongside or replacing `data/sample.pdf`.

**Note:** the collection also still has 8 leftover duplicate `sample.pdf` chunks from earlier test-driven ingests. Wiping them requires deleting/recreating the Qdrant Cloud collection, which is a destructive action on a shared cloud store — flagged for your sign-off rather than done automatically; harmless to leave as-is in the meantime (`sample.pdf` just isn't part of the intended public-demo set).

**Acceptance criteria**
- [x] Demo PDFs organized under `data/` (matching the existing ingestion convention) rather than `docs/`
- [x] A script (e.g. `scripts/ingest_demo_docs.py`) ingests both PDFs into the Qdrant Cloud collection, reusing `ingest_pdf_bytes`
- [x] Confirmed via Qdrant that both documents' chunks are present with distinct, correct `source` metadata
- [x] A sample question against each document returns a correctly grounded, cited answer

### 20. Remove PDF upload UI from frontend
Since documents are now pre-loaded server-side (ticket 19) rather than user-uploaded, remove `FileUpload.tsx` and its wiring from `App.tsx` — visitors can only ask questions about the pre-loaded documents. Scope note: this removes the *frontend* upload UI only; the backend `POST /ingest` endpoint itself is left as-is (securing/removing it entirely is an API Gateway/access-control concern, already discussed as part of ticket 23's deployment work, not this ticket).

**Acceptance criteria**
- [x] `FileUpload.tsx` and its usage in `App.tsx` removed
- [x] Frontend e2e tests referencing upload (`upload.spec.ts`, `full-flow.spec.ts`) updated or removed accordingly
- [x] Chat-only flow still verified working end-to-end via Playwright

### 21. Add PDF viewer with page-anchored citation links
Citations now always point at one of a small, fixed set of pre-loaded PDFs (or none, per ticket 18's fallback). Let visitors open the actual cited PDF, jumped to the right page, straight from a citation — so they can verify the grounded answer against the real source.

**Acceptance criteria**
- [x] Backend serves each demo PDF's raw bytes at a stable URL (e.g. `GET /documents/{filename}`) with `Content-Type: application/pdf`
- [x] Each citation in the UI is a clickable link
- [x] Clicking a citation opens the correct PDF in a new tab, scrolled to the cited page (`#page=N` fragment)
- [x] The "no relevant chunks found" fallback (ticket 18) shows no citation link, consistent with its distinct styling

### 22. Add "About this project" section to the chat page
Add explanatory copy to the chat page describing what this application is, its scope as a RAG portfolio demo, and which documents are available to ask about — so a first-time visitor has context before typing a question.

**Acceptance criteria**
- [x] A visible section on the page explains the app's purpose and scope in a short paragraph or two
- [x] Mentions which documents are loaded and can be asked about
- [x] Doesn't crowd out or break the chat/citation layout
- [x] Includes 3-5 clickable example questions that submit directly to the chat without retyping

### 23. Deploy backend to AWS (EC2 + API Gateway)
Provision an EC2 instance and run the backend container there using the same Docker image built in ticket 9 — not a separate deploy config. Put an API Gateway HTTP API in front of EC2 so the backend gets a public HTTPS endpoint, throttling, and API keys without any backend code changes.

**Acceptance criteria**
- [ ] EC2 instance runs the backend container from the same Docker image used locally
- [x] Backend connects to a managed Qdrant Cloud cluster (not a local container) via env vars — done ahead of this ticket, verified live against the real cluster
- [ ] API Gateway sits in front of EC2 and is reachable at a public HTTPS URL
- [ ] Env vars/secrets configured on the instance (e.g. SSM Parameter Store or an instance-local `.env`), not committed

### 24. Deploy frontend to AWS (S3 + CloudFront)
Build the React frontend (`vite build`) and deploy the static assets to an S3 bucket fronted by a CloudFront distribution, pointed at the API Gateway URL from ticket 23.

**Acceptance criteria**
- [ ] Frontend builds as a static export and uploads to S3
- [ ] CloudFront distribution serves the site at a public HTTPS URL
- [ ] Frontend successfully calls the deployed backend through API Gateway

### 25. Checkpoint: live public demo link
Final deliverable: a live, public link anyone can click and try.

**Acceptance criteria**
- [ ] Link works from a fresh browser/incognito session
- [ ] README updated with the live link
