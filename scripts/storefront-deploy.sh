#!/usr/bin/env bash
# Build the storefront into .next-build, then swap it in atomically and restart (watchdog brings it back).
# A failed build leaves the running site untouched.
set -euo pipefail
cd /workspace/orp/medusa/apps/storefront
rm -rf .next-build
NEXT_DIST_DIR=.next-build npx next build
rm -rf .next-prev
pid=$(ss -ltnp "sport = :3000" | grep -oP 'pid=\K[0-9]+' | head -1 || true)
mv .next .next-prev && mv .next-build .next
[ -n "${pid:-}" ] && kill "$pid" || true
for i in $(seq 1 30); do sleep 2; ss -ltn "sport = :3000" | grep -q LISTEN && { echo "storefront up"; exit 0; }; done
echo "storefront did not come back; rolling back"; rm -rf .next && mv .next-prev .next; exit 1
