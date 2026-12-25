# When the phone rings

First stop the pain, then look for the reason.

## API errors
1. `docker compose ps` (or `kubectl get pods`): is something restarting?
2. `curl http://127.0.0.1:8088/api/v1/products -i`: read `code` and `traceId`. Open the trace in Jaeger.
3. Did it start with a release? Go back first: `kubectl rollout undo deployment/api`. Look for the reason later.
4. Database down? `/health/ready` says so. The API returns by itself when the database does.

## Slow assistant
1. Open one slow trace. Which bar is long: `rerank`, `postgresql` or `chat`?
2. `chat` is long: the provider is slow. Nothing to fix here. If it fails before the first word, the backup answers.
3. It hurts customers now: an admin switches the assistant off in "الإدارة". The shop keeps selling.

## Outbox stuck
```sql
SELECT type, count(*), min(created_at), max(last_error) FROM outbox
WHERE processed_at IS NULL GROUP BY type;
```
Rows with `dead_at` failed five times. Fix the reason, then let them run again:
```sql
UPDATE outbox SET dead_at = NULL, attempts = 0, available_at = now() WHERE dead_at IS NOT NULL;
```

## Budget finished for a shop
The assistant answers 429. This is the limit doing its job. Look at `ai_calls` for one user with thousands of rows
before you raise `tenants.monthly_token_limit`.

## Restore a backup
`bash ops/scripts/backup.sh` makes one and proves that it can be restored. Practise this once a month, not during a fire.
