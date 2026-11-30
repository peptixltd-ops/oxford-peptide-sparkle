#!/usr/bin/env bash
# Idempotent: starts the watchdog if not already running (the watchdog itself also holds a flock, so
# concurrent callers - e.g. several shells sourcing ~/.bashrc - can never create duplicates).
pgrep -f "bash .*staging-watchdog.sh" >/dev/null && { echo "watchdog already running"; exit 0; }
nohup setsid bash /workspace/orp/medusa/scripts/staging-watchdog.sh >/dev/null 2>&1 < /dev/null &
echo "watchdog started"
