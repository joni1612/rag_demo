"""Phase 1 checkpoint: ingest a PDF and answer a hardcoded question about it, from the terminal."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from scripts.ingest_pdf import ingest_pdf
from app.services.retrieval import retrieve_chunks, build_prompt
from app.services.llm import generate_answer

QUESTION = "What are Orbital Coffee Roasters' sustainability initiatives?"


def main() -> None:
    ingest_pdf()

    chunks = retrieve_chunks(QUESTION)
    prompt = build_prompt(QUESTION, chunks)
    answer = generate_answer(prompt)

    print("\nQuestion:", QUESTION)
    print("\nAnswer:\n" + answer)


if __name__ == "__main__":
    main()
