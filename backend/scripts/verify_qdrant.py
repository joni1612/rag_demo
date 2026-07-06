"""Smoke test: confirm we can create a collection and upsert/query a vector in Qdrant."""

import os
import sys

from dotenv import load_dotenv
from qdrant_client import QdrantClient
from qdrant_client.http import models as qmodels

load_dotenv()

QDRANT_HOST = os.getenv("QDRANT_HOST", "localhost")
QDRANT_PORT = int(os.getenv("QDRANT_PORT", "6333"))
COLLECTION_NAME = "test_collection"
VECTOR_SIZE = 4


def main() -> None:
    client = QdrantClient(host=QDRANT_HOST, port=QDRANT_PORT)

    if client.collection_exists(COLLECTION_NAME):
        client.delete_collection(COLLECTION_NAME)

    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=qmodels.VectorParams(size=VECTOR_SIZE, distance=qmodels.Distance.COSINE),
    )
    print(f"Created collection '{COLLECTION_NAME}'")

    test_vector = [0.1, 0.2, 0.3, 0.4]
    client.upsert(
        collection_name=COLLECTION_NAME,
        points=[
            qmodels.PointStruct(
                id=1,
                vector=test_vector,
                payload={"source": "smoke_test"},
            )
        ],
    )
    print("Upserted 1 test point")

    response = client.query_points(
        collection_name=COLLECTION_NAME,
        query=test_vector,
        limit=1,
    )
    results = response.points

    if not results or results[0].id != 1 or results[0].payload.get("source") != "smoke_test":
        print("FAILED: query did not return the expected point")
        sys.exit(1)

    print(f"Query returned point id={results[0].id} score={results[0].score} payload={results[0].payload}")

    client.delete_collection(COLLECTION_NAME)
    print(f"Cleaned up collection '{COLLECTION_NAME}'")
    print("SUCCESS: Qdrant push/query verified")


if __name__ == "__main__":
    main()
