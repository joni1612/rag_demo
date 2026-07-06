# RAG Doc Chat — Frontend

React (Vite) + Tailwind chat UI for the RAG Doc Chat portfolio project — upload a PDF, chat with it, see grounded, cited answers. See `../backend/docs/rag-doc-chat-architecture.md` for the full architecture and `../backend/docs/rag-doc-chat-tickets.md` for the build log.

## Setup

```bash
npm install
npm run dev
```

Serves the app at `http://localhost:5173`.

## Build

```bash
npm run build
```

Outputs a static build to `dist/`, ready to deploy to S3 + CloudFront.

## Testing & visual verification

Automated e2e tests (Playwright):

```bash
npx playwright test
```

This auto-starts the dev server if one isn't already running (see `playwright.config.ts`), so it's a single self-contained command.

Ad-hoc visual verification during development — take a screenshot of the running dev server without writing a test file:

```bash
npm run dev &
npx playwright screenshot http://localhost:5173 screenshot.png
```

Useful for eyeballing a UI change quickly, or when a change can't easily be asserted on with a Playwright test.
