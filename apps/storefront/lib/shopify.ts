"use client";

/** Same checkout entry points as the live site. Payment is completed on the Medusa sandbox checkout. */
export const BAC_WATER_UPSELL = {
  slug: "bacteriostatic-water",
  code: "BACWATER2OFF",
  amountOff: 2,
} as const;

export function getVariantGid(slug: string, variantId: string) {
  return `${slug}::${variantId}`;
}

export function openCheckoutTab() {
  return null;
}

export function closeCheckoutTab(_tab?: unknown) {}

export function sendToCheckout(_tab: unknown, _url?: string) {
  window.location.assign("/checkout");
}

export type CheckoutLine = { merchandiseId: string; quantity: number };
export const CHECKOUT_LINES_KEY = "orp_checkout_lines";

/** Bank / Buy Now path: hands exactly these lines to the Medusa checkout page (the cart itself is not changed). */
export async function createCheckout(
  lines: CheckoutLine[],
  _subtotal?: number,
  extraDiscountCodes: string[] = [],
) {
  try {
    sessionStorage.setItem(CHECKOUT_LINES_KEY, JSON.stringify({ lines, codes: extraDiscountCodes }));
  } catch {
    /* storage unavailable */
  }
  return "/checkout";
}
