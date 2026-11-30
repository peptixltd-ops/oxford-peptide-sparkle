"use client";
// GTM / Stape server-side dataLayer helpers.
// All ecommerce events append the `_stape` suffix as required by the
// server container triggers configured in bhs.oxfordresearchpeptides.com.
// Each push includes a unique `event_id` for Meta browser/server dedup.

import { getProduct, getVariant, type Product, type Variant } from "./products";
import type { CheckoutLine } from "./shopify";
import { tiktokTrack, type TikTokContent } from "@/lib/tiktok";
import { hasAnalyticsConsent } from "@/lib/consent";

type Item = {
  item_id: string;
  item_name: string;
  price: number;
  quantity?: number;
  item_brand?: string;
  item_category?: string;
  item_variant?: string;
};

const CURRENCY = "GBP";
const BRAND = "Oxford Research Peptides";
const CATEGORY = "Research Peptide";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

function eventId(name: string) {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${name}_${Date.now()}_${rand}`;
}

function push(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (!hasAnalyticsConsent()) return;
  window.dataLayer = window.dataLayer || [];
  // Same id under both spellings: the agency GTM currently uses its own Unique Event ID
  // for Meta browser + CAPI dedup, but eventID is the standard Meta pixel field name.
  if (typeof payload.event_id === "string" && payload.eventID == null) payload.eventID = payload.event_id;
  // GA4 recommends clearing ecommerce object before pushing a new one
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push(payload);
}

function toItem(product: Product, variant: Variant, quantity = 1): Item {
  return {
    item_id: `${product.slug}-${variant.id}`,
    item_name: product.name,
    price: variant.price,
    quantity,
    item_brand: BRAND,
    item_category: CATEGORY,
    item_variant: variant.label,
  };
}

function toTikTokContent(product: Product, variant: Variant, quantity: number): TikTokContent {
  return {
    content_id: `${product.slug}-${variant.id}`,
    content_type: "product",
    content_name: product.name,
    content_category: CATEGORY,
    brand: BRAND,
    quantity,
    price: variant.price,
  };
}

export function trackViewItem(product: Product, variant: Variant) {
  const id = eventId("view_item");
  tiktokTrack("ViewContent", {
    contents: [toTikTokContent(product, variant, 1)],
    value: variant.price,
    currency: CURRENCY,
    eventId: id,
  });
  push({
    event: "view_item_stape",
    event_id: id,
    ecommerce: {
      currency: CURRENCY,
      value: variant.price,
      items: [toItem(product, variant, 1)],
    },
  });
}

export function trackAddToCart(product: Product, variant: Variant, quantity: number) {
  const id = eventId("add_to_cart");
  tiktokTrack("AddToCart", {
    contents: [toTikTokContent(product, variant, quantity)],
    value: variant.price * quantity,
    currency: CURRENCY,
    eventId: id,
  });
  push({
    event: "add_to_cart_stape",
    event_id: id,
    ecommerce: {
      currency: CURRENCY,
      value: variant.price * quantity,
      items: [toItem(product, variant, quantity)],
    },
  });
}

export function trackRemoveFromCart(product: Product, variant: Variant, quantity: number) {
  push({
    event: "remove_from_cart_stape",
    event_id: eventId("remove_from_cart"),
    ecommerce: {
      currency: CURRENCY,
      value: variant.price * quantity,
      items: [toItem(product, variant, quantity)],
    },
  });
}

type CartLine = { product: Product; variant: Variant; quantity: number };

function linesToItems(lines: CartLine[]): Item[] {
  return lines.map(l => toItem(l.product, l.variant, l.quantity));
}
function linesValue(lines: CartLine[]) {
  return lines.reduce((s, l) => s + l.variant.price * l.quantity, 0);
}

export function trackViewCart(lines: CartLine[]) {
  push({
    event: "view_cart_stape",
    event_id: eventId("view_cart"),
    ecommerce: {
      currency: CURRENCY,
      value: linesValue(lines),
      items: linesToItems(lines),
    },
  });
}

export function trackBeginCheckout(lines: CartLine[]) {
  const id = eventId("begin_checkout");
  tiktokTrack("InitiateCheckout", {
    contents: lines.map(l => toTikTokContent(l.product, l.variant, l.quantity)),
    value: linesValue(lines),
    currency: CURRENCY,
    eventId: id,
  });
  push({
    event: "begin_checkout_stape",
    event_id: id,
    ecommerce: {
      currency: CURRENCY,
      value: linesValue(lines),
      items: linesToItems(lines),
    },
  });
}

// ---- Checkout-funnel events -------------------------------------------------

/** Resolve `${slug}::${variantId}` checkout lines to the catalogue (same ids as the cart events). */
function checkoutLinesToCartLines(lines: CheckoutLine[]): CartLine[] {
  return lines.flatMap((line) => {
    const [slug, variantId] = String(line.merchandiseId || "").split("::");
    const product = getProduct(slug);
    if (!product) return [];
    return [{ product, variant: getVariant(product, variantId), quantity: line.quantity }];
  });
}

/** begin_checkout from the one-page checkout / card path (lines as handed to checkout). */
export function trackBeginCheckoutLines(lines: CheckoutLine[]) {
  const cartLines = checkoutLinesToCartLines(lines);
  if (cartLines.length) trackBeginCheckout(cartLines);
}

type StepExtras = { total?: number; shippingTier?: string; paymentType?: string; coupon?: string };

function stepPayload(event: string, lines: CheckoutLine[], x: StepExtras) {
  const cartLines = checkoutLinesToCartLines(lines);
  if (!cartLines.length) return;
  const ecommerce: Record<string, unknown> = {
    currency: CURRENCY,
    value: x.total ?? linesValue(cartLines),
    items: linesToItems(cartLines),
  };
  if (x.coupon) ecommerce.coupon = x.coupon;
  if (x.shippingTier) ecommerce.shipping_tier = x.shippingTier;
  if (x.paymentType) ecommerce.payment_type = x.paymentType;
  push({ event, event_id: eventId(event.replace(/_stape$/, "")), ecommerce });
}

export function trackAddShippingInfo(lines: CheckoutLine[], x: StepExtras = {}) {
  stepPayload("add_shipping_info_stape", lines, x);
}

export function trackAddPaymentInfo(lines: CheckoutLine[], x: StepExtras = {}) {
  stepPayload("add_payment_info_stape", lines, x);
}

// ---- Purchase ---------------------------------------------------------------

/** Built server-side from the completed cart (see lib/purchase-payload.ts). */
export type PurchasePayload = {
  order_id: string;
  display_id?: number | string | null;
  order_number?: string | null;
  currency: string;
  value: number;
  tax: number;
  shipping: number;
  coupon?: string;
  items: Item[];
  user_data: {
    email?: string;
    phone?: string;
    address: { first_name?: string; last_name?: string; city?: string; state?: string; postal_code?: string; country?: string };
  };
};

export const PURCHASE_HANDOFF_KEY = "orp_purchase_payload_v1";
const PURCHASE_SEEN_KEY = "orp_purchase_tracked_v1";

/** Return page stores the payload so the confirmation page can fire the purchase once. */
export function stashPurchase(payload: PurchasePayload | null | undefined) {
  if (!payload) return;
  try { sessionStorage.setItem(PURCHASE_HANDOFF_KEY, JSON.stringify(payload)); } catch { /* storage unavailable */ }
}

/**
 * Fire purchase_stape once per order. Guarded against refreshes / back-forward
 * by consuming the handoff and remembering the transaction id.
 */
export function trackPurchaseFromHandoff(orderRef: string | null | undefined, orderNumber: string | null | undefined) {
  if (typeof window === "undefined") return false;
  let payload: PurchasePayload | null = null;
  try { payload = JSON.parse(sessionStorage.getItem(PURCHASE_HANDOFF_KEY) || "null"); } catch { /* ignore */ }
  if (!payload) return false;
  const number = payload.order_number || orderNumber || String(payload.display_id || orderRef || payload.order_id);
  const displayId = String(number).replace(/^#/, "");
  let seen: string[] = [];
  try { seen = JSON.parse(localStorage.getItem(PURCHASE_SEEN_KEY) || "[]"); } catch { /* ignore */ }
  try { sessionStorage.removeItem(PURCHASE_HANDOFF_KEY); } catch { /* ignore */ }
  if (seen.includes(number)) return false;
  try { localStorage.setItem(PURCHASE_SEEN_KEY, JSON.stringify([...seen, number].slice(-50))); } catch { /* ignore */ }
  const ecommerce: Record<string, unknown> = {
    transaction_id: number,
    currency: payload.currency || CURRENCY,
    value: payload.value,
    tax: payload.tax,
    shipping: payload.shipping,
    items: payload.items,
  };
  if (payload.coupon) ecommerce.coupon = payload.coupon;
  push({
    event: "purchase_stape",
    event_id: `${displayId}_purchase`,
    ecommerce,
    user_data: payload.user_data,
  });
  return true;
}
