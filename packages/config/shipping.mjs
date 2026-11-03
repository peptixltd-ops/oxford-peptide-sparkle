/**
 * UK/GBP shipping rules shared by the storefront and the Medusa fulfillment provider.
 * Amounts are major GBP units. Norway is excluded. Russia and Belarus stay blocked,
 * matching the live site. VAT is intentionally not calculated here.
 */

export const SHIPPING_RULES = {
  currency: "gbp",
  freeFromGbp: 12,
  uk: {
    express: { amount: 5.99, freeFromGbp: 20, label: "UK Express", days: "Priority Royal Mail" },
    standard: { amount: 3.99, freeFromGbp: 12, label: "UK Standard", days: "Royal Mail Tracked 24, next working day" },
  },
  international: { amount: 15, label: "International Shipping", days: "Varies by destination" },
  excluded: ["NO", "RU", "BY"],
  dispatchCutoff: "14:00",
  dispatchTimezone: "Europe/London",
};

const EXCLUDED_REASONS = {
  NO: "Shipping to Norway is not available.",
  RU: "Shipping to Russia and Belarus is not available.",
  BY: "Shipping to Russia and Belarus is not available.",
};

export function normaliseCountry(country) {
  return String(country || "").trim().toUpperCase();
}

export function quoteShipping(subtotal, country, method = "standard") {
  const code = normaliseCountry(country);
  const goods = Number(subtotal);
  if (!Number.isFinite(goods) || goods < 0) {
    throw new Error("A valid goods subtotal is required to quote shipping.");
  }
  if (!code) throw new Error("A destination country is required.");
  if (EXCLUDED_REASONS[code]) throw new Error(EXCLUDED_REASONS[code]);
  if (code !== "GB") {
    return {
      country: code,
      method: "international",
      amount: SHIPPING_RULES.international.amount,
      label: SHIPPING_RULES.international.label,
      currency: "gbp",
    };
  }
  const selected = method === "express" ? "express" : "standard";
  const tier = SHIPPING_RULES.uk[selected];
  const amount = goods >= tier.freeFromGbp ? 0 : tier.amount;
  return {
    country: code,
    method: selected,
    amount,
    label: amount === 0 ? `${tier.label} (free from £${tier.freeFromGbp})` : tier.label,
    currency: "gbp",
  };
}

export function shippingMethodsFor(country) {
  const code = normaliseCountry(country);
  if (EXCLUDED_REASONS[code]) return [];
  if (code !== "GB") return ["international"];
  return ["standard", "express"];
}
