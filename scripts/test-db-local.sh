#!/usr/bin/env bash
# Runs the migrations, seed and RLS tests against a throwaway local PostgreSQL
# (no Docker or Supabase CLI needed). Requires PostgreSQL 15+ binaries.
#
#   PG_BIN=/usr/lib/postgresql/16/bin scripts/test-db-local.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PG_BIN="${PG_BIN:-$(dirname "$(command -v initdb 2>/dev/null || echo /usr/lib/postgresql/16/bin/initdb)")}"
WORK="$(mktemp -d)"
PORT="${PGPORT_TEST:-55432}"
trap '"$PG_BIN/pg_ctl" -D "$WORK/data" stop -m immediate >/dev/null 2>&1 || true; rm -rf "$WORK"' EXIT

"$PG_BIN/initdb" -D "$WORK/data" -U postgres --auth=trust >/dev/null
"$PG_BIN/pg_ctl" -D "$WORK/data" -o "-p $PORT -k $WORK -c listen_addresses=''" -l "$WORK/log" start >/dev/null

PSQL=(psql -h "$WORK" -p "$PORT" -U postgres -v ON_ERROR_STOP=1 -q -X)
"${PSQL[@]}" -c "create database abide_test" postgres

run() { "${PSQL[@]}" -d abide_test -f "$1"; }
run "$ROOT/supabase/tests/supabase_stub.sql"
for f in "$ROOT"/supabase/migrations/*.sql; do
  echo "migrate: $(basename "$f")"
  run "$f"
done
echo "seed: seed.sql"
run "$ROOT/supabase/seed.sql"
echo "songs in library: $("${PSQL[@]}" -d abide_test -tA -c 'select count(*) from public.song_library')"
for t in "$ROOT"/supabase/tests/*_test.sql; do
  echo "tests: $(basename "$t")"
  run "$t"
done
