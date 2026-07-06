"""Qdrant connection + collection setup."""

from qdrant_client import QdrantClient
from qdrant_client.http import models as qmodels

from app.config import EMBEDDING_DIM, QDRANT_COLLECTION_NAME, QDRANT_HOST, QDRANT_PORT


def get_client() -> QdrantClient:
    return QdrantClient(host=QDRANT_HOST, port=QDRANT_PORT)


def ensure_collection(client: QdrantClient) -> None:
    if not client.collection_exists(QDRANT_COLLECTION_NAME):
        client.create_collection(
            collection_name=QDRANT_COLLECTION_NAME,
            vectors_config=qmodels.VectorParams(size=EMBEDDING_DIM, distance=qmodels.Distance.COSINE),
        )
