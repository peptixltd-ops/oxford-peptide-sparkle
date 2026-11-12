#!/usr/bin/env bash
# Staging watchdog: every 10s, (re)starts any service whose port is not listening.
# Port-based, so it never kills or duplicates a process another worker started manually.
# ngrok is also probed for a live reserved-domain tunnel (ERR_NGROK_3200 / endpoint offline).
# Start: scripts/staging-up.sh   Stop: scripts/staging-down.sh   Logs: /workspace/orp/medusa/*.log, watchdog.log
ROOT=/workspace/orp/medusa
INFRA=/workspace/orp/infra
NGROK_URL=https://cackle-defrost-stank.ngrok-free.dev
NGROK_BIN="$INFRA/ngrok"
NGROK_PATTERN="$NGROK_BIN http 8080 --url=$NGROK_URL"
NGROK_COOLDOWN=20
NGROK_LAST_RESTART=0
PROBE=/tmp/orp-ngrok-probe.html

listening() { ss -ltn "sport = :$1" | grep -q LISTEN; }
log() { echo "$(date '+%F %T') $*" >> "$ROOT/watchdog.log"; }
start() { # name port dir cmd...
  local name=$1 port=$2 dir=$3; shift 3
  if ! listening "$port"; then
    log "$name (:$port) down -> starting"
    (cd "$dir" && nohup setsid "$@" >> "$ROOT/$name.log" 2>&1 < /dev/null &)
  fi
}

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
  [[ "$status" != "000" ]] || return 0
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
    # If a stray ngrok API is still bound, stop our binary only.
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
  (cd "$INFRA" && nohup setsid "$NGROK_BIN" http 8080 --url="$NGROK_URL" --log stdout >> "$ROOT/ngrok.log" 2>&1 < /dev/null &)
}

while true; do
  start postgres 5432 "$INFRA" "$INFRA/node_modules/@embedded-postgres/linux-x64/native/bin/postgres" -D pgdata -p 5432 -k /tmp
  start redis 6379 "$INFRA" "$INFRA/mamba/envs/r/bin/redis-server" --port 6379
  start backend 9000 "$ROOT/apps/backend/apps/backend" npx medusa start --types
  start storefront 3000 "$ROOT/apps/storefront" npx next start --port 3000
  start staging-proxy 8080 "$ROOT" node scripts/staging-proxy.mjs
  if ! ngrok_healthy; then
    restart_ngrok
  fi
  sleep 10
done
