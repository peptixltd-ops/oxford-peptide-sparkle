#!/usr/bin/env bash
# Maintained unit tests for the live Medusa storefront and backend.
# Does not run the leftover src/lib tests from the retired TanStack app,
# and does not run Playwright (those need a running storefront).
set -euo pipefail
cd "$(dirname "$0")/.."
node --test packages/config/*.test.mjs apps/storefront/lib/consent.test.mjs
bun test apps/backend/apps/backend/src/lib/shipping.test.ts apps/backend/apps/backend/src/lib/email/email-images.test.ts
