import { NextRequest, NextResponse } from "next/server";
import { prepareCart } from "@/lib/checkout-server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const cart = await prepareCart({ lines: body.lines, customer: body.customer, method: body.shippingMethod === "express" ? "express" : "standard", codes: body.discountCodes });
    return NextResponse.json({ cart_id: cart.id, cart });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not start checkout." }, { status: 400 });
  }
}
