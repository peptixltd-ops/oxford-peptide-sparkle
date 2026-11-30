/**
 * Public Black Friday checkout promotion (BLACKFRIDAY30).
 * Applied automatically when the feature flag is on (or in preview) and the
 * clock is before the end instant. Not a health offer: checkout/pricing only.
 *
 * End: 1 Dec 2026 00:01 Europe/London (GMT, UTC+0).
 * Shipping during the promo: UK Standard is £4.99, or free when the goods
 * total AFTER the 30% (and BEFORE the Pay by bank 5%) is at least £15.
 * UK Express is £5.99, or free from the same £15 goods figure.
 * International stays a flat £15.
 */

export const PUBLIC_BF_PROMO = {
  code: "BLACKFRIDAY30",
  percent: 30,
  endsAt: "2026-12-01T00:01:00+00:00",
  label: "BLACKFRIDAY30 −30%",
  alreadyAppliedMessage: "BLACKFRIDAY30 is already applied on this order.",
  rejectMessage:
    "BLACKFRIDAY30 is already applied on this order, so other discount codes can't be used with this offer.",
  shipping: {
    ukStandardAmount: 4.99,
    ukStandardFreeFromGbp: 15,
  },
  header: "x-orp-bfcm-preview",
  cookie: "orp_bfcm_preview",
};

export function isPublicBfPromoWindow(now = Date.now()) {
  const ends = Date.parse(PUBLIC_BF_PROMO.endsAt);
  return Number.isFinite(ends) && now < ends;
}

export function resolvePublicBfPromoMode(env = process.env) {
  const raw = String(env.BFCM_PUBLIC_PROMO_MODE || "off").trim().toLowerCase();
  if (raw === "on" || raw === "1" || raw === "live" || raw === "true") return "on";
  if (raw === "preview") return "preview";
  return "off";
}

/**
 * @param {{ now?: number, mode?: string, preview?: boolean }} opts
 * mode: off | preview | on
 * preview: true when the request carries a valid preview secret
 */
export function publicBfPromoActive(opts = {}) {
  const now = opts.now ?? Date.now();
  if (!isPublicBfPromoWindow(now)) return false;
  const mode = opts.mode || "off";
  if (mode === "on") return true;
  if (mode === "preview" && opts.preview) return true;
  return false;
}

export function previewSecretValid(provided, env = process.env) {
  const expected = String(env.BFCM_PUBLIC_PROMO_PREVIEW_SECRET || "");
  const got = String(provided || "");
  return Boolean(expected) && got.length === expected.length && got === expected;
}

export function publicBfPromoDiscount(subtotal) {
  const pence = Math.round(Number(subtotal || 0) * 100);
  if (pence <= 0) return 0;
  return Math.round(pence * (PUBLIC_BF_PROMO.percent / 100)) / 100;
}

/** Goods total after 30% off, in pounds, for the UK Standard free-shipping check. */
export function goodsAfterPublicBfPromo(subtotal) {
  const pence = Math.round(Number(subtotal || 0) * 100);
  const off = Math.round(pence * (PUBLIC_BF_PROMO.percent / 100));
  return Math.max(0, pence - off) / 100;
}

export function isPublicBfPromoCode(code) {
  return String(code || "").trim().toUpperCase() === PUBLIC_BF_PROMO.code;
}

function moneyGbp(n) {
  return Math.max(0, Math.round(Number(n) * 100) / 100);
}

function itemsSubtotal(items) {
  return (items || []).reduce((sum, item) => {
    const qty = Number(item?.quantity ?? 1);
    const line = item?.subtotal ?? item?.original_total ?? (Number(item?.unit_price ?? 0) * (Number.isFinite(qty) ? qty : 0));
    const n = Number(line);
    return sum + (Number.isFinite(n) ? n : 0);
  }, 0);
}

function promoOffFromItems(items) {
  return (items || []).reduce((sum, item) => {
    return sum + (item?.adjustments || [])
      .filter((a) => isPublicBfPromoCode(String(a?.code || "")))
      .reduce((s, a) => s + Number(a.amount || 0), 0);
  }, 0);
}

/**
 * Goods figure used for shipping while the public promo is on the cart:
 * after 30%, before Pay by bank. Never treats "missing item_subtotal + a
 * discount" as £0 — that was charging paid shipping on every promo order.
 *
 * Accepts a cart or a Medusa fulfillment context (fields may be nested under
 * `.cart`, and `item_subtotal` is often missing on the context).
 */
export function goodsForPromoShipping(input) {
  const nested = input?.cart && typeof input.cart === "object" ? input.cart : null;
  const items = input?.items || nested?.items || [];
  const subRaw = input?.item_subtotal ?? nested?.item_subtotal;
  const subField = subRaw != null && subRaw !== "" ? Number(subRaw) : NaN;
  const fromItems = itemsSubtotal(items);
  const sub = Number.isFinite(subField) && subField > 0 ? subField : fromItems;

  let promoOff = promoOffFromItems(items);
  if (promoOff < 0) promoOff = -promoOff;

  if (sub > 0 && promoOff > 0) return moneyGbp(sub - promoOff);

  const totalRaw = input?.item_total ?? nested?.item_total;
  if (totalRaw != null && totalRaw !== "") {
    const total = Number(totalRaw);
    if (Number.isFinite(total) && total > 0) return moneyGbp(total);
  }
  if (sub > 0) return goodsAfterPublicBfPromo(sub);
  return 0;
}
