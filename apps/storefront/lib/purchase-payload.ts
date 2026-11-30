// Server-only: turns a completed Medusa cart into the purchase_stape payload.
// All Medusa store totals are in major units (pounds), so values pass through as-is.
import type { PurchasePayload } from "./tracking";

type CartLike = {
  id: string; email?: string | null; total?: number; shipping_total?: number; tax_total?: number; discount_total?: number;
  items?: Array<{ product_title?: string; title?: string; product_handle?: string; variant_title?: string; variant_sku?: string | null; quantity: number; unit_price: number }>;
  promotions?: Array<{ code?: string }>;
  shipping_address?: Record<string, string | null | undefined> | null;
};

const num = (n: unknown) => Math.round((Number(n) || 0) * 100) / 100;

export function buildPurchasePayload(cart: CartLike, order: { id: string; display_id?: number | null }, orderNumber?: string | null): PurchasePayload {
  const a = cart.shipping_address || {};
  const code = (cart.promotions || []).map((p) => p.code).filter(Boolean)[0];
  return {
    order_id: order.id,
    display_id: order.display_id ?? null,
    order_number: orderNumber || null,
    currency: "GBP",
    value: num(cart.total),
    tax: num(cart.tax_total),
    shipping: num(cart.shipping_total),
    ...(code ? { coupon: code } : {}),
    items: (cart.items || []).map((i) => ({
      // Same id scheme as the browser cart events: `${slug}-${size}`.
      item_id: `${i.product_handle}-${i.variant_title}`,
      item_name: i.product_title || i.title || "",
      price: num(i.unit_price),
      quantity: i.quantity,
      item_brand: "Oxford Research Peptides",
      item_category: "Research Peptide",
      item_variant: i.variant_title || undefined,
    })),
    user_data: {
      email: cart.email || undefined,
      phone: a.phone || undefined,
      address: {
        first_name: a.first_name || undefined,
        last_name: a.last_name || undefined,
        city: a.city || undefined,
        state: a.province || undefined,
        postal_code: a.postal_code || undefined,
        country: a.country_code ? String(a.country_code).toUpperCase() : undefined,
      },
    },
  };
}
