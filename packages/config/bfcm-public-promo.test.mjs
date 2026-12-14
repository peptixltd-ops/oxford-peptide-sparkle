import test from "node:test";
import assert from "node:assert/strict";
import {
  PUBLIC_BF_PROMO,
  isPublicBfPromoWindow,
  resolvePublicBfPromoMode,
  publicBfPromoActive,
  publicBfPromoDiscount,
  goodsAfterPublicBfPromo,
  isPublicBfPromoCode,
  previewSecretValid,
  goodsForPromoShipping,
} from "./bfcm-public-promo.mjs";
import { quoteShipping } from "./shipping.mjs";

test("window is open now and closed at 1 Dec 2026 00:01 UK", () => {
  assert.equal(isPublicBfPromoWindow(Date.parse("2026-11-27T15:00:00+00:00")), true);
  assert.equal(isPublicBfPromoWindow(Date.parse("2026-11-30T23:59:59+00:00")), true);
  assert.equal(isPublicBfPromoWindow(Date.parse("2026-12-01T00:00:59+00:00")), true);
  assert.equal(isPublicBfPromoWindow(Date.parse("2026-12-01T00:01:00+00:00")), false);
  assert.equal(PUBLIC_BF_PROMO.endsAt, "2026-12-01T00:01:00+00:00");
});

test("flag: off never applies, on applies in-window, preview needs the secret path", () => {
  const now = Date.parse("2026-11-28T12:00:00+00:00");
  assert.equal(publicBfPromoActive({ now, mode: "off", preview: true }), false);
  assert.equal(publicBfPromoActive({ now, mode: "on", preview: false }), true);
  assert.equal(publicBfPromoActive({ now, mode: "preview", preview: false }), false);
  assert.equal(publicBfPromoActive({ now, mode: "preview", preview: true }), true);
  assert.equal(publicBfPromoActive({ now: Date.parse("2026-12-01T00:01:00+00:00"), mode: "on", preview: true }), false);
  assert.equal(resolvePublicBfPromoMode({ BFCM_PUBLIC_PROMO_MODE: "ON" }), "on");
  assert.equal(resolvePublicBfPromoMode({}), "off");
});

test("30% is calculated in pence; £50 -> £15 off, £35 remaining", () => {
  assert.equal(publicBfPromoDiscount(50), 15);
  assert.equal(goodsAfterPublicBfPromo(50), 35);
  assert.equal(publicBfPromoDiscount(8), 2.4);
  assert.equal(goodsAfterPublicBfPromo(8), 5.6);
  assert.equal(publicBfPromoDiscount(15), 4.5);
  assert.equal(goodsAfterPublicBfPromo(15), 10.5);
  // £21.43 * 30% = £6.43 off, remaining £15.00 exactly — free Standard
  assert.equal(goodsAfterPublicBfPromo(21.43), 15);
  assert.equal(isPublicBfPromoCode("blackfriday30"), true);
  assert.equal(isPublicBfPromoCode("BLACKFRIDAY-ABCD"), false);
});

test("promo shipping: UK Standard £4.99 below £15 after discount, free from £15; Express also free from £15; International unchanged", () => {
  const promo = { publicPromo: true };
  assert.equal(quoteShipping(14.99, "GB", "standard", promo).amount, 4.99);
  assert.equal(quoteShipping(15, "GB", "standard", promo).amount, 0);
  assert.equal(quoteShipping(35, "GB", "standard", promo).amount, 0);
  // Express is £5.99 / free from £15, measured on the same (post-discount) goods figure
  assert.equal(quoteShipping(14.99, "GB", "express", promo).amount, 5.99);
  assert.equal(quoteShipping(15, "GB", "express", promo).amount, 0);
  assert.equal(quoteShipping(19.99, "GB", "express", promo).amount, 0);
  // International still a flat £15
  assert.equal(quoteShipping(35, "US", "standard", promo).amount, 15);
  // After promo, Standard is £3.99 / free from £15 (no longer £12)
  assert.equal(quoteShipping(14.99, "GB", "standard").amount, 3.99);
  assert.equal(quoteShipping(15, "GB", "standard").amount, 0);
  assert.equal(quoteShipping(11.99, "GB", "standard").amount, 3.99);
});

test("goodsForPromoShipping uses real basket value when item_subtotal is missing", () => {
  const items = [
    { unit_price: 63, quantity: 1, adjustments: [{ code: "BLACKFRIDAY30", amount: 18.9 }] },
    { unit_price: 70, quantity: 1, adjustments: [{ code: "BLACKFRIDAY30", amount: 21 }] },
  ];
  // The live bug: fulfillment context has items + promo adjustments, but no item_subtotal
  assert.equal(goodsForPromoShipping({ items }), 93.1);
  // When item_subtotal is present, subtract the 30% only
  assert.equal(goodsForPromoShipping({ item_subtotal: 133, items }), 93.1);
  // Never return 0 just because item_subtotal is missing/0 while a discount exists
  assert.equal(goodsForPromoShipping({ item_subtotal: 0, items }), 93.1);
  // Nested cart (fulfillment context)
  assert.equal(goodsForPromoShipping({ cart: { item_subtotal: 133, items } }), 93.1);
  // Fall back to item_total when it is already after 30% and no line items
  assert.equal(goodsForPromoShipping({ item_total: 44.1 }), 44.1);
  // Negative adjustment amounts still work
  assert.equal(goodsForPromoShipping({
    item_subtotal: 50,
    items: [{ adjustments: [{ code: "BLACKFRIDAY30", amount: -15 }] }],
  }), 35);
  // Empty cart stays 0
  assert.equal(goodsForPromoShipping({}), 0);
});

test("preview secret is compared exactly and fails closed", () => {
  const env = { BFCM_PUBLIC_PROMO_PREVIEW_SECRET: "s3cret" };
  assert.equal(previewSecretValid("s3cret", env), true);
  assert.equal(previewSecretValid("s3crett", env), false);
  assert.equal(previewSecretValid("", env), false);
  assert.equal(previewSecretValid("s3cret", {}), false);
});
