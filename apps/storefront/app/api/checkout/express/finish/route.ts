import { NextRequest, NextResponse } from "next/server";
import { finishExpress } from "@/lib/checkout-server";

/** Back from the express page: copies the wallet's contact onto the basket and reports whether the payment landed. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const id = String(body.cart_id || "");
  if (!id) return NextResponse.json({ error: "Missing basket." }, { status: 400 });
  try { return NextResponse.json(await finishExpress(id, body.email ? String(body.email) : undefined, body.phone ? String(body.phone) : undefined)); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Could not confirm the express payment." }, { status: 400 }); }
}
