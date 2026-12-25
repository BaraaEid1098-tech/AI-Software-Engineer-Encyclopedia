"""The HTTP side of the AI worker: three small, read-only functions, plus the background indexer."""
import asyncio
import contextlib
import logging
import os
from typing import Annotated

import joblib
from fastapi import FastAPI, Response
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from psycopg_pool import AsyncConnectionPool
from pydantic import BaseModel, StringConstraints, Field

from .embedding import Embedder
from .ingest import run_forever
from .rerank import rerank
from .train_intents import MODEL_FILE

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
ShortText = Annotated[str, StringConstraints(min_length=1, max_length=2_000)]
PassageText = Annotated[str, StringConstraints(max_length=6_000)]


class EmbedRequest(BaseModel):
    texts: list[ShortText] = Field(min_length=1, max_length=64)


class RerankRequest(BaseModel):
    query: ShortText
    passages: list[PassageText] = Field(max_length=50)


class ClassifyRequest(BaseModel):
    text: ShortText


embedder = Embedder()
classifier = joblib.load(MODEL_FILE)
state: dict = {"indexer": None}


@contextlib.asynccontextmanager
async def lifespan(_: FastAPI):
    database = os.getenv("DATABASE_URL", "")
    if not database:  # handy for tests: the three functions work without a database
        yield
        return
    async with AsyncConnectionPool(database, min_size=1, max_size=4, open=False) as pool:
        state["indexer"] = asyncio.create_task(run_forever(pool, embedder))
        yield
        state["indexer"].cancel()
        with contextlib.suppress(asyncio.CancelledError):
            await state["indexer"]


app = FastAPI(title="ShopCore AI worker", lifespan=lifespan)

if traces_url := os.getenv("OTEL_TRACES_URL"):
    provider = TracerProvider(resource=Resource.create({"service.name": "shopcore-ai-worker"}))
    provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter(endpoint=traces_url)))
    trace.set_tracer_provider(provider)
    FastAPIInstrumentor.instrument_app(app, excluded_urls="health")


@app.post("/embed")
async def embed(request: EmbedRequest) -> dict:
    vectors = await embedder.embed(request.texts)
    return {"model": embedder.model, "vectors": vectors.tolist()}


@app.post("/rerank")
def rerank_passages(request: RerankRequest) -> dict:
    return {"scores": rerank(request.query, request.passages)}


@app.post("/classify")
def classify(request: ClassifyRequest) -> dict:
    chances = classifier.predict_proba([request.text])[0]
    best = chances.argmax()
    return {"intent": str(classifier.classes_[best]), "confidence": round(float(chances[best]), 4)}


@app.get("/health")
def health(response: Response) -> dict:
    task = state["indexer"]
    if task is not None and task.done():
        response.status_code = 503
        return {"status": "indexer_stopped"}
    return {"status": "ok"}
