import { NextRequest, NextResponse } from "next/server";
import { finalizeCart } from "@/lib/checkout-server";

export async function POST(request: NextRequest) {
  const { cart_id } = await request.json();
  const order = await finalizeCart(String(cart_id || ""));
  return order ? NextResponse.json({ order_id: order.id, display_id: order.display_id }) : NextResponse.json({ pending: true }, { status: 202 });
}
