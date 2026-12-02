#!/usr/bin/env bash
# Sobe um PostgreSQL 16 temporário, aplica o shim + migrações e roda os testes de RLS.
# Uso: bash supabase/tests/run.sh   (requer binários do PostgreSQL 16 no PATH ou em /usr/lib/postgresql/16/bin)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PGBIN="${PGBIN:-/usr/lib/postgresql/16/bin}"
DATA="$(mktemp -d)"
PORT="${PGPORT_TEST:-55432}"
RUNAS=""
if [ "$(id -u)" = "0" ]; then chown -R postgres "$DATA"; RUNAS="sudo -u postgres"; fi
$RUNAS "$PGBIN/initdb" -D "$DATA" -A trust -U postgres >/dev/null
$RUNAS "$PGBIN/pg_ctl" -D "$DATA" -o "-p $PORT -k /tmp" -l "$DATA/log" start >/dev/null
trap '$RUNAS "$PGBIN/pg_ctl" -D "$DATA" stop -m fast >/dev/null; rm -rf "$DATA"' EXIT
PSQL=(psql -h /tmp -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q)
"${PSQL[@]}" -f "$HERE/00_supabase_shim.sql"
for f in "$HERE"/../migrations/*.sql; do "${PSQL[@]}" -f "$f"; done
"${PSQL[@]}" -o /dev/null -f "$HERE/10_rls_isolation_test.sql" 2>&1 | sed -e "s/^psql:[^ ]* NOTICE:  /  /"
# o \\echo final vai para a saída padrão
"${PSQL[@]}" -c "select 1" >/dev/null
