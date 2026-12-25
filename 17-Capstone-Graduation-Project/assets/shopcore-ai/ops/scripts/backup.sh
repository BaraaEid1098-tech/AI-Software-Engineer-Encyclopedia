#!/usr/bin/env bash
# Makes a backup, then proves it: restores it into an empty database and counts the rows of every table.
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p backups
file="backups/shopcore-$(date -u +%Y%m%dT%H%M%SZ).dump"
in_db() { docker compose exec -T postgres "$@"; }
count='SELECT string_agg(format($q$SELECT %L AS t, count(*) FROM %I$q$, tablename, tablename), $q$ UNION ALL $q$ ORDER BY tablename) FROM pg_tables WHERE schemaname = $q$public$q$'
rows() { in_db psql -U postgres -d "$1" -At -c "$(in_db psql -U postgres -d "$1" -At -c "$count")"; }

before="$(rows shopcore)"
in_db pg_dump -U postgres -d shopcore -Fc > "$file"
echo "saved $file ($(wc -c < "$file") bytes)"

in_db createdb -U postgres restore_check
trap 'in_db dropdb -U postgres --if-exists restore_check' EXIT
start=$SECONDS
in_db pg_restore -U postgres -d restore_check --exit-on-error < "$file"
if [[ "$(rows restore_check)" == "$before" ]]; then
  echo "restore works: $(wc -l <<< "$before") tables have the same number of rows ($((SECONDS - start)) s)"
else
  echo "the restored copy is different"; diff <(echo "$before") <(rows restore_check) || true; exit 1
fi
