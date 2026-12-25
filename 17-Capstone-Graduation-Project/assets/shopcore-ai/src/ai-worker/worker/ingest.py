"""Takes "document.uploaded" events from the outbox and builds the search index."""
import asyncio
import logging
import uuid

from psycopg import AsyncConnection
from psycopg_pool import AsyncConnectionPool

from .chunking import split_document
from .embedding import Embedder

log = logging.getLogger("worker.ingest")
IDLE_SECONDS = 1.0


async def index_document(connection: AsyncConnection, embedder: Embedder, tenant_id: uuid.UUID, document_id: str) -> int:
    """Replaces all chunks of one document. Running it twice gives the same result, so a repeated event is harmless."""
    async with connection.transaction():
        await connection.execute("SELECT set_config('app.tenant_id', %s, true)", (str(tenant_id),))
        row = await (await connection.execute("SELECT title, body FROM documents WHERE id = %s", (document_id,))).fetchone()
        if row is None:
            return 0  # deleted while it was waiting in the queue
        title, body = row
        chunks = split_document(title, body)
        # The title and heading go into the vector too: "30 days" alone does not say 30 days of what.
        vectors = await embedder.embed([f"{title}\n{c.heading}\n{c.content}" for c in chunks])
        await connection.execute("DELETE FROM chunks WHERE document_id = %s", (document_id,))
        async with connection.cursor() as cursor:
            await cursor.executemany(
                """INSERT INTO chunks (id, tenant_id, document_id, ordinal, heading, content, model, embedding)
                   VALUES (%s, %s, %s, %s, %s, %s, %s, %s::vector)""",
                [
                    (uuid.uuid4(), tenant_id, document_id, i, c.heading, c.content, embedder.model, str(v.tolist()))
                    for i, (c, v) in enumerate(zip(chunks, vectors))
                ],
            )
        await connection.execute(
            "UPDATE documents SET status = 'indexed', error = NULL, indexed_at = now() WHERE id = %s", (document_id,)
        )
        return len(chunks)


async def drain_once(pool: AsyncConnectionPool, embedder: Embedder) -> int:
    async with pool.connection() as connection:
        events = await (
            await connection.execute("SELECT id, tenant_id, payload FROM outbox_claim(ARRAY['document.uploaded'], 5, interval '2 minutes')")
        ).fetchall()
    for event_id, tenant_id, payload in events:
        document_id = payload["documentId"]
        try:
            async with pool.connection() as connection:
                count = await index_document(connection, embedder, tenant_id, document_id)
                await connection.execute("SELECT outbox_complete(%s)", (event_id,))
            log.info("indexed document %s into %d chunks", document_id, count)
        except Exception as error:  # one bad document must not stop the others
            log.exception("document %s failed", document_id)
            async with pool.connection() as connection:
                await connection.execute("SELECT outbox_fail(%s, %s)", (event_id, repr(error)))
                async with connection.transaction():
                    await connection.execute("SELECT set_config('app.tenant_id', %s, true)", (str(tenant_id),))
                    await connection.execute(
                        "UPDATE documents SET status = 'failed', error = %s WHERE id = %s", (type(error).__name__, document_id)
                    )
    return len(events)


async def run_forever(pool: AsyncConnectionPool, embedder: Embedder) -> None:
    while True:
        try:
            if await drain_once(pool, embedder) == 0:
                await asyncio.sleep(IDLE_SECONDS)
        except asyncio.CancelledError:
            raise
        except Exception:
            log.exception("the queue is not reachable; trying again")
            await asyncio.sleep(5)
