import { NextRequest, NextResponse } from "next/server";
import { completeCart, getCart } from "@/lib/checkout-server";

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("cart") || "";
  try { return NextResponse.json({ cart: await getCart(id) }); }
  catch { return NextResponse.json({ error: "Checkout session not found." }, { status: 404 }); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const order = await completeCart(String(body.cart_id || ""), String(body.card || ""));
    return NextResponse.json({ order_id: order.id, display_id: order.display_id, email: order.email });
  } catch (error) {
    const status = (error as { status?: number }).status || 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Payment failed." }, { status });
  }
}
