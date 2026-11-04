"use client";

import type { CheckoutLine } from "./shopify";

/**
 * Card path, same as live: the delivery-details modal first, then the secure
 * payment screen. On staging the payment screen is the Medusa test provider.
 */
export async function startNiftiPayCheckout(lines: CheckoutLine[], discountCodes: string[] = []) {
  if (lines.length === 0) throw new Error("No items available for checkout");
  const { collectCustomerDetails } = await import("@/components/niftipay-details-form");
  const result = await collectCustomerDetails(() => {}, lines);
  if (!result) return;
  let saved: string | undefined;
  try { saved = JSON.parse(localStorage.getItem("orp_discount") || "null")?.code; } catch { /* ignore */ }
  const response = await fetch("/api/checkout/prepare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lines, customer: result.details, shippingMethod: result.shippingMethod, discountCodes: [...discountCodes, ...(saved ? [saved] : [])] }),
  });
  const data = await response.json();
  if (!response.ok || !data.cart_id) throw new Error(data.error ?? "Could not start card payment. Please try again.");
  window.location.assign(`/checkout/pay?cart=${encodeURIComponent(data.cart_id)}`);
}
