import { NextRequest, NextResponse } from "next/server";
import { getCart, paymentOptions, startPayment, type PaymentChoice } from "@/lib/checkout-server";

export async function GET(request: NextRequest) {
  if (request.nextUrl.searchParams.get("options")) return NextResponse.json(await paymentOptions());
  const id = request.nextUrl.searchParams.get("cart") || "";
  try { return NextResponse.json({ cart: await getCart(id) }); }
  catch { return NextResponse.json({ error: "Checkout session not found." }, { status: 404 }); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const origin = request.headers.get("x-forwarded-host") ? `https://${request.headers.get("x-forwarded-host")}` : request.nextUrl.origin;
    const r = await startPayment(String(body.cart_id || ""), (body.provider || "sandbox") as PaymentChoice, String(body.card || ""), origin);
    if ("redirect_url" in r) return NextResponse.json({ redirect_url: r.redirect_url });
    return NextResponse.json({ order_id: r.order.id, display_id: r.order.display_id, email: r.order.email });
  } catch (error) {
    const status = (error as { status?: number }).status || 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Payment failed." }, { status });
  }
}
