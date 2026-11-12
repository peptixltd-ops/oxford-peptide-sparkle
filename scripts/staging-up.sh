#!/usr/bin/env bash
# Idempotent: starts the watchdog if not already running.
pgrep -f staging-watchdog.sh >/dev/null && { echo "watchdog already running"; exit 0; }
nohup setsid bash /workspace/orp/medusa/scripts/staging-watchdog.sh >/dev/null 2>&1 < /dev/null &
echo "watchdog started"
