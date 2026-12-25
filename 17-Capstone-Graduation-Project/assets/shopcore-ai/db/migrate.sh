#!/usr/bin/env bash
# Applies every file in db/migrations once, in order. Safe to run many times.
set -euo pipefail
cd "$(dirname "$0")"
: "${DATABASE_URL:?set DATABASE_URL to the admin connection string}"
: "${APP_DB_PASSWORD:?}" "${WORKER_DB_PASSWORD:?}"

run() { psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q "$@"; }

run -c "CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())"

files=(migrations/*.sql)
if [[ "${SEED_DEMO:-false}" == "true" ]]; then files+=(seed/*.sql); fi

for file in "${files[@]}"; do
  name="$(basename "$file")"
  done_already="$(run -At -c "SELECT 1 FROM schema_migrations WHERE name = '$name'")"
  if [[ "$done_already" == "1" ]]; then echo "skip  $name"; continue; fi
  # --single-transaction: the file and its record succeed together or not at all.
  run --single-transaction \
      -v app_password="$APP_DB_PASSWORD" -v worker_password="$WORKER_DB_PASSWORD" \
      -c "SELECT pg_advisory_xact_lock(72010001)" -f "$file" \
      -c "INSERT INTO schema_migrations (name) VALUES ('$name')" >/dev/null
  echo "apply $name"
done
