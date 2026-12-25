# ShopCore AI

An online shop for many tenants, with an Arabic support assistant that answers from the shop's own policies,
shows its sources, reads order status, and asks a person before any money moves.

It runs on one laptop, without an API key and without internet after the first build.

## Run it

You need Docker. That is all.

```powershell
powershell -ExecutionPolicy Bypass -File ops/scripts/new-env.ps1   # Linux and macOS: bash ops/scripts/new-env.sh
docker compose up -d --build --wait
```

Open http://127.0.0.1:8088. The password of every demo user is `Demo-pass-2026`.

| Shop | Role | What to try |
|---|---|---|
| nakheel | customer | Ask "كم مدة إرجاع المنتج؟", then "أريد استرداد مبلغ الطلب 1002" |
| nakheel | admin | Open "الإدارة", approve the refund, add a document, switch the assistant off |
| bahr | customer | Ask the same first question: the answer is 14 days here, not 30 |

Stop it with `docker compose down`. Add `-v` to delete the data too.

## How it is built

```
browser ──> nginx (web) ──> .NET 10 API ──> PostgreSQL 17 + pgvector
                               │  │            ▲
                               │  └─> Redis    │ outbox events
                               └────> Python AI worker (embed, rerank, classify, index)
```

| Folder | What is inside |
|---|---|
| `src/ShopCore.Domain` | Rules only: order states, refund window |
| `src/ShopCore.Application` | Ports, and the assistant loop with its limits |
| `src/ShopCore.Infrastructure` | PostgreSQL, Redis, the AI worker client, the model providers |
| `src/ShopCore.Api` | HTTP, sign-in, rate limits, live updates, MCP |
| `src/ai-worker` | Python: chunks, vectors, reranking, intent classifier |
| `src/web` | Angular, right to left |
| `db` | Plain SQL migrations and demo data |
| `tests`, `evals`, `load` | Proof |
| `ops`, `docs` | Kubernetes, scripts, alerts, decisions |

The decisions and their price are in [docs/ADR.md](docs/ADR.md).

## Proof

Measured on 2026-12-25, one Windows laptop, Docker Desktop with 8 GB, `demo` provider.
The demo provider copies sentences from the sources. It is not a real model, so its speed and its cost say nothing about a real one.

| What | Result | How to repeat it |
|---|---|---|
| .NET unit and architecture tests | 22 of 22 | `dotnet test tests/ShopCore.UnitTests` |
| Integration tests on real PostgreSQL and Redis | 11 of 11 | `dotnet test tests/ShopCore.IntegrationTests` |
| Python tests | 8 of 8 | see `.github/workflows/ci.yml` |
| Web tests | 5 of 5 | `npx ng test --watch=false` in `src/web` |
| Intent classifier, 60 unseen sentences | macro-F1 0.932 | runs while the image is built |
| Right source among the four sent | 140 of 147 | `python evals/run_eval.py` |
| Right fact in the answer | 133 of 147 | same command |
| Says "I do not know" when it should | 17 of 20 | same command |
| 200 catalog requests per second, p95 | 2.4 ms | `load/shop.js` |
| 10 orders per second, p95 | 5.5 ms | `load/shop.js` |
| Failed requests in the load test | 0 of 8,603 | `load/shop.js` |
| Backup restored and compared | 19 tables | `bash ops/scripts/backup.sh` |

Run the evaluation on fresh demo data (`docker compose down -v` first): a refunded order cannot be refunded again.
The evaluation needs a higher limit than a person does: set `AI_PER_MINUTE=1000` before `docker compose up`.

## Use a real model

In `.env`, for example:

```
AI_PROVIDER=anthropic
AI_MAIN_MODEL=claude-opus-5-6
AI_FAST_MODEL=claude-haiku-5-5
AI_API_KEY=...
```

Key or sign-in: `ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart`

`AI_PROVIDER=openai` with `AI_ENDPOINT` works with servers that speak the OpenAI protocol.
Add the prices of your models under `Assistant:Prices`, or the cost column stays zero.
**These two providers compile, but they were never called from here.** Run `evals/run_eval.py` before you trust them.

## Known limits

- The payment button is a demo. A real shop waits for the signed webhook of a payment provider.
- The local embedding compares words, not deep meaning. It finds "ترجيع" because of a list we wrote, not because it understands.
- The golden set was read while the word lists were tuned. It protects from getting worse; it does not promise 90% on new questions.
- The Kubernetes files pass schema validation. They were not deployed to a cluster.
- The CI file was not run on GitHub from here. Its commands were run by hand.
