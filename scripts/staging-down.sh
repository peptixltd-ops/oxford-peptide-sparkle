#!/usr/bin/env bash
# Stops watchdog and app processes (leaves postgres/redis running).
pkill -f staging-watchdog.sh
for p in 9000 3000 8080 4040; do fuser -k $p/tcp 2>/dev/null; done
echo stopped
