#!/usr/bin/env bash
# Staging watchdog: every 10s, (re)starts any service whose port is not listening.
# Port-based, so it never kills or duplicates a process another worker started manually.
# Single instance: guarded by flock, so repeated staging-up.sh / .bashrc launches can never stack up.
# Self-healing: if the box was restarted and node_modules / the storefront build / postgres dirs are
# missing, it restores them (in the background, with a retry cooldown) instead of looping on a failing start.
# ngrok is also probed for a live reserved-domain tunnel (ERR_NGROK_3200 / endpoint offline).
# Start: scripts/staging-up.sh   Stop: scripts/staging-down.sh   Logs: /workspace/orp/medusa/*.log, watchdog.log
ROOT=/workspace/orp/medusa
INFRA=/workspace/orp/infra
BACKEND_ROOT="$ROOT/apps/backend"
BACKEND_DIR="$BACKEND_ROOT/apps/backend"
STOREFRONT_DIR="$ROOT/apps/storefront"
PG_BIN="$INFRA/node_modules/@embedded-postgres/linux-x64/native/bin/postgres"
REDIS_BIN="$INFRA/mamba/envs/r/bin/redis-server"
NGROK_URL=https://cackle-defrost-stank.ngrok-free.dev
NGROK_BIN="$INFRA/ngrok"
NGROK_PATTERN="$NGROK_BIN http 8080 --url=$NGROK_URL"
NGROK_COOLDOWN=20
NGROK_LAST_RESTART=0
PROBE=/tmp/orp-ngrok-probe.html
SVC_COOLDOWN=30        # min seconds between start attempts of one service (no log spam / no tight loops)
REPAIR_COOLDOWN=300    # min seconds between repair attempts of one thing after a failure

# ---- single instance -------------------------------------------------------------------------
exec 9>/tmp/orp-staging-watchdog.lock
flock -n 9 || exit 0

listening() { ss -ltn "sport = :$1" | grep -q LISTEN; }
log() { echo "$(date '+%F %T') $*" >> "$ROOT/watchdog.log"; }
declare -A LAST_START LAST_REPAIR

# Launch detached, WITHOUT inheriting the lock fd (9) so children never keep the lock alive.
start() { # name port dir cmd...
  local name=$1 port=$2 dir=$3; shift 3
  listening "$port" && return 0
  local now; now=$(date +%s)
  (( now - ${LAST_START[$name]:-0} < SVC_COOLDOWN )) && return 0
  LAST_START[$name]=$now
  log "$name (:$port) down -> starting"
  ( cd "$dir" && exec nohup setsid "$@" >> "$ROOT/$name.log" 2>&1 < /dev/null 9>&- ) &
}

# Run a repair in the background (once at a time, with cooldown after failure). Args: key lockname cmd...
repair() {
  local key=$1 lock=$2; shift 2
  local now; now=$(date +%s)
  (( now - ${LAST_REPAIR[$key]:-0} < REPAIR_COOLDOWN )) && return 1
  if flock -n "/tmp/orp-repair-$lock.lock" true 2>/dev/null; then
    LAST_REPAIR[$key]=$now
    log "repair[$key]: starting ($*)"
    ( flock -n 8 || exit 0
      if "$@" >> "$ROOT/repair-$key.log" 2>&1; then log "repair[$key]: ok"; else log "repair[$key]: FAILED (see repair-$key.log), retry in ${REPAIR_COOLDOWN}s"; fi
    ) 8>"/tmp/orp-repair-$lock.lock" 9>&- &
  fi
  return 1
}
repair_running() { ! flock -n "/tmp/orp-repair-$1.lock" true 2>/dev/null; }

# ---- readiness checks (return 0 when ready; otherwise kick off a repair and return 1) ---------
infra_deps_ok() { [[ -x "$PG_BIN" ]] && [[ -e "$(dirname "$PG_BIN")/../lib/libpq.so.5" ]]; }
fix_infra_deps() { # reinstall locked deps (postgres binaries), then hydrate their lib symlinks
  cd "$INFRA" && npm ci --no-audit --no-fund && \
  (cd node_modules/@embedded-postgres/linux-x64 && node scripts/hydrate-symlinks.js)
}
pgdata_prepare() { # idempotent, non-destructive: perms + empty dirs lost by snapshot/restore. NEVER initdb.
  local d="$INFRA/pgdata"
  [[ -f "$d/PG_VERSION" ]] || { log "pgdata missing PG_VERSION - NOT initialising; needs manual restore from /workspace/orp/import/backups"; return 1; }
  chmod 700 "$d"
  local s; for s in pg_commit_ts pg_dynshmem pg_notify pg_replslot pg_serial pg_snapshots pg_stat pg_stat_tmp pg_tblspc pg_twophase pg_logical/mappings pg_logical/snapshots pg_wal/archive_status; do
    [[ -d "$d/$s" ]] || mkdir -p "$d/$s"
  done
  # stale pid file from an unclean shutdown, only when no postgres for this datadir is alive
  if [[ -f "$d/postmaster.pid" ]] && ! pgrep -f "postgres -D pgdata" >/dev/null && ! listening 5432; then
    rm -f "$d/postmaster.pid"
  fi
  return 0
}
backend_deps_ok() { [[ -x "$BACKEND_ROOT/node_modules/.bin/medusa" ]]; }
fix_backend_deps() { cd "$BACKEND_ROOT" && npm ci --no-audit --no-fund; }
backend_build_ok() { [[ -f "$BACKEND_DIR/.medusa/server/medusa-config.js" ]]; }
fix_backend_build() { cd "$BACKEND_DIR" && "$BACKEND_ROOT/node_modules/.bin/medusa" build; }
storefront_deps_ok() { [[ -x "$STOREFRONT_DIR/node_modules/.bin/next" ]]; }
fix_storefront_deps() { cd "$STOREFRONT_DIR" && npm ci --no-audit --no-fund; }
storefront_build_ok() { [[ -s "$STOREFRONT_DIR/.next/BUILD_ID" ]]; }
fix_storefront_build() { STOREFRONT_BUILD_ONLY=1 "$ROOT/scripts/storefront-deploy.sh"; }

# True when the reserved ngrok domain is actually serving our preview (not an offline error page).
ngrok_healthy() {
  listening 4040 || return 1
  local api
  api=$(curl -fsS --max-time 3 http://127.0.0.1:4040/api/tunnels 2>/dev/null) || return 1
  echo "$api" | grep -q 'cackle-defrost-stank.ngrok-free.dev' || return 1
  local status
  status=$(curl -sS --max-time 8 -A "orp-watchdog" -o "$PROBE" -w '%{http_code}' "$NGROK_URL/" 2>/dev/null || echo 000)
  if [[ -f "$PROBE" ]] && grep -qE 'ERR_NGROK_[0-9]+|endpoint is offline|ngrok-free\.dev is offline' "$PROBE"; then
    return 1
  fi
  # API has the tunnel and the public page is not an ngrok offline error (502 from our proxy is fine).
  return 0
}

restart_ngrok() {
  local now
  now=$(date +%s)
  if (( now - NGROK_LAST_RESTART < NGROK_COOLDOWN )); then
    return 0
  fi
  NGROK_LAST_RESTART=$now
  log "ngrok tunnel unhealthy (ERR_NGROK_3200 / endpoint offline or missing) -> restarting once"
  # Kill only the reserved-domain ngrok, then wait for :4040 to free so we do not start a duplicate.
  pkill -f "$NGROK_PATTERN" 2>/dev/null || true
  local i
  for i in 1 2 3 4 5 6 7 8; do
    listening 4040 || break
    pgrep -f "$NGROK_BIN" >/dev/null && pkill -f "$NGROK_PATTERN" 2>/dev/null || true
    sleep 1
  done
  if listening 4040 && pgrep -f "$NGROK_PATTERN" >/dev/null; then
    log "ngrok still listening after pkill; not starting a second process"
    return 0
  fi
  if pgrep -f "$NGROK_PATTERN" >/dev/null; then
    log "ngrok process already present; not starting a duplicate"
    return 0
  fi
  ( cd "$INFRA" && exec nohup setsid "$NGROK_BIN" http 8080 --url="$NGROK_URL" --log stdout >> "$ROOT/ngrok.log" 2>&1 < /dev/null 9>&- ) &
}

while true; do
  # postgres (existing data dir only; never initdb)
  if ! listening 5432; then
    if ! infra_deps_ok; then repair infra-deps infra-deps fix_infra_deps
    elif pgdata_prepare; then
      start postgres 5432 "$INFRA" "$PG_BIN" -D pgdata -p 5432 -k /tmp
    fi
  fi
  [[ -x "$REDIS_BIN" ]] && start redis 6379 "$INFRA" "$REDIS_BIN" --port 6379

  # backend: needs deps + build, and postgres + redis up
  if ! listening 9000; then
    if ! backend_deps_ok; then repair backend-deps backend-deps fix_backend_deps
    elif ! backend_build_ok; then repair backend-build backend-build fix_backend_build
    elif listening 5432 && listening 6379 && ! repair_running backend-deps && ! repair_running backend-build; then
      start backend 9000 "$BACKEND_DIR" "$BACKEND_ROOT/node_modules/.bin/medusa" start --types
    fi
  fi

  # storefront: needs deps + production build; the build runs in the background so the loop never blocks
  if ! listening 3000; then
    if ! storefront_deps_ok; then repair storefront-deps storefront-deps fix_storefront_deps
    elif ! storefront_build_ok; then repair storefront-build storefront-build fix_storefront_build
    elif ! repair_running storefront-deps && ! repair_running storefront-build; then
      start storefront 3000 "$STOREFRONT_DIR" "$STOREFRONT_DIR/node_modules/.bin/next" start --port 3000
    fi
  fi

  start staging-proxy 8080 "$ROOT" node scripts/staging-proxy.mjs
  if ! ngrok_healthy; then
    restart_ngrok
  fi
  sleep 10
done
