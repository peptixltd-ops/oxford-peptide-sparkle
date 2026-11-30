#!/usr/bin/env bash
# Build the storefront into .next-build, then swap it in atomically and restart (watchdog brings it back).
# A failed build leaves the running site untouched.
# Safe on a fresh box (no .next yet). STOREFRONT_BUILD_ONLY=1 builds+swaps without restart/wait.
set -euo pipefail
cd /workspace/orp/medusa/apps/storefront
rm -rf .next-build
NEXT_DIST_DIR=.next-build npx next build
rm -rf .next-prev
pid=$(ss -ltnp "sport = :3000" | grep -oP 'pid=\K[0-9]+' | head -1 || true)
# .next may be missing (fresh box / first build): only keep a rollback copy when one exists.
if [ -d .next ]; then mv .next .next-prev; fi
mv .next-build .next
# STOREFRONT_BUILD_ONLY=1: used by the watchdog (nothing to restart, it starts the server itself).
[ -n "${STOREFRONT_BUILD_ONLY:-}" ] && { echo "build swapped in"; exit 0; }
[ -n "${pid:-}" ] && kill "$pid" || true
for i in $(seq 1 30); do sleep 2; ss -ltn "sport = :3000" | grep -q LISTEN && { echo "storefront up"; exit 0; }; done
echo "storefront did not come back; rolling back"; rm -rf .next; [ -d .next-prev ] && mv .next-prev .next; exit 1
