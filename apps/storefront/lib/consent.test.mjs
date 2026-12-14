import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "consent.ts"), "utf8");

test("Consent Mode v2 defaults deny ads and analytics storage", () => {
  assert.match(src, /consent','default'/);
  for (const key of ["ad_storage", "ad_user_data", "ad_personalization", "analytics_storage", "personalization_storage"]) {
    assert.match(src, new RegExp(`${key}:'denied'`));
  }
  assert.match(src, /functionality_storage:'granted'/);
  assert.match(src, /security_storage:'granted'/);
});

test("marketing tags load only after accept, and reject keeps them denied", () => {
  assert.match(src, /__orpLoadMarketing/);
  assert.match(src, /__orpDenyMarketing/);
  assert.match(src, /if\(c==='accepted'\) window\.__orpLoadMarketing\(\)/);
  assert.match(src, /else if\(c==='rejected'\) window\.__orpDenyMarketing\(\)/);
  assert.match(src, /gtag\/js\?id=/);
  assert.match(src, /analytics\.tiktok\.com\/i18n\/pixel\/events\.js/);
  assert.match(src, /function isProd\(\)/);
  assert.match(src, /if\(!isProd\(\)\) return/);
});
