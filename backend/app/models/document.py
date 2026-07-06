from dataclasses import dataclass


@dataclass
class Chunk:
    text: str
    source: str
    page: int
    chunk_id: str
