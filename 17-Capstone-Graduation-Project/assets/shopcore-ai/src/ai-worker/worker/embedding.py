"""Turns text into 384 numbers. Texts with similar words get similar numbers."""
import hashlib
import os
from functools import lru_cache

import httpx
import numpy as np

from .text import terms

DIMENSIONS = 384
LOCAL_MODEL = "hash-ngram-v1"


def _pieces(text: str) -> list[tuple[str, float]]:
    """Whole words count most. Three-letter pieces catch different forms of the same word."""
    pieces: list[tuple[str, float]] = []
    for term in terms(text):
        pieces.append((term, 1.0))
        padded = f"<{term}>"
        grams = {padded[i : i + 3] for i in range(len(padded) - 2)}
        pieces += [(gram, 0.6 / len(grams)) for gram in grams]
    return pieces


@lru_cache(maxsize=50_000)
def _slot(piece: str) -> tuple[int, float]:
    # Python's own hash() changes on every start, so the index would be useless after a restart.
    digest = hashlib.blake2b(piece.encode(), digest_size=8).digest()
    return int.from_bytes(digest[:4], "big") % DIMENSIONS, 1.0 if digest[4] & 1 else -1.0


def embed_local(texts: list[str]) -> np.ndarray:
    vectors = np.zeros((len(texts), DIMENSIONS), dtype=np.float32)
    for row, text in enumerate(texts):
        for piece, weight in _pieces(text):
            slot, sign = _slot(piece)
            vectors[row, slot] += sign * weight
        length = np.linalg.norm(vectors[row])
        if length == 0:  # nothing useful in the text: pgvector cannot compare an all-zero vector
            vectors[row, 0] = length = 1.0
        vectors[row] /= length
    return vectors


class Embedder:
    """The local one is free and works offline. Set EMBEDDING_URL to use a real model; then re-index every document."""

    def __init__(self) -> None:
        self.url = os.getenv("EMBEDDING_URL", "")
        self.model = os.getenv("EMBEDDING_MODEL", "") if self.url else LOCAL_MODEL
        self._key = os.getenv("EMBEDDING_API_KEY", "")

    async def embed(self, texts: list[str]) -> np.ndarray:
        if not self.url:
            return embed_local(texts)
        async with httpx.AsyncClient(timeout=20) as client:
            reply = await client.post(
                f"{self.url.rstrip('/')}/embeddings",
                headers={"Authorization": f"Bearer {self._key}"},
                json={"model": self.model, "input": texts, "dimensions": DIMENSIONS},
            )
        reply.raise_for_status()
        rows = sorted(reply.json()["data"], key=lambda item: item["index"])
        vectors = np.array([row["embedding"] for row in rows], dtype=np.float32)
        if vectors.shape != (len(texts), DIMENSIONS):
            raise ValueError(f"expected {(len(texts), DIMENSIONS)}, got {vectors.shape}")
        return vectors
