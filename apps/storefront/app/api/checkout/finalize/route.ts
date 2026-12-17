import { NextRequest, NextResponse } from "next/server";
import { finalizeCart, getCart } from "@/lib/checkout-server";
import { medusa } from "@/lib/medusa";
import { buildPurchasePayload } from "@/lib/purchase-payload";

export async function POST(request: NextRequest) {
  const { cart_id } = await request.json();
  const id = String(cart_id || "");
  // Read the cart first: it is the source of the purchase_stape tracking payload (the cart id is the secret).
  const cart = await getCart(id).catch(() => null);
  const order = await finalizeCart(id);
  if (!order) return NextResponse.json({ pending: true }, { status: 202 });
  let tracking = null;
  if (cart) {
    const r = await medusa<{ order_number?: string }>(`/store/orp/order-number?ref=${encodeURIComponent(order.id)}`, { cache: "no-store" }).catch(() => null);
    tracking = buildPurchasePayload(cart, order, r?.order_number);
  }
  return NextResponse.json({ order_id: order.id, display_id: order.display_id, tracking });
}
