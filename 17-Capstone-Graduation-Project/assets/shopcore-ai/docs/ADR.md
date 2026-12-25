# Decisions

Each one says what we chose, what we gave up, and when to think again.

## 1. One .NET program, split into layers. Not microservices.
One team, one database, one release. Calls inside a program do not fail like calls over a network.
**Price:** a bug in one part can stop all parts. **Think again** when two teams block each other's releases.
An architecture test fails the build when a layer imports the wrong one.

## 2. Python only where its libraries win
Vectors, reranking and the classifier live in a small Python service. It holds no business rules and no money.
**Price:** one more thing to run. **Think again** if .NET libraries cover the same work.

## 3. PostgreSQL also for vectors
The vector of a chunk and its tenant are one row, so one transaction and one security rule cover both.
**Price:** slower than a dedicated vector database at tens of millions of chunks. **Think again** when p95 of the search passes 50 ms.

## 4. The database separates the tenants
Row Level Security adds the tenant condition to every query. A forgotten `WHERE` returns nothing instead of everything.
**Price:** every query runs inside a transaction that names its tenant.

## 5. Outbox instead of a message broker
The event is a row in the same transaction as the change. It cannot be lost, but it can arrive twice, so every reader must accept that.
**Price:** workers ask the table every half second. **Think again** above a few hundred events a second.

## 6. Server-Sent Events for answers, SignalR for news
An answer is one response that ends. News comes at any time. Each tool does one job.

## 7. The model proposes, code decides
Limits, permissions, refunds and tenants are checked in C#. The model never receives a tool that can skip them.
Refunds stop for a person.

## 8. Reserve tokens before the call, settle after it
Counting only afterwards lets a hundred parallel requests pass the limit together.
**Price:** two extra writes for each question, and a sweeper for servers that die in the middle.
