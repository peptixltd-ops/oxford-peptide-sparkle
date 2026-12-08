import { NextRequest, NextResponse } from "next/server";
import { cardSession } from "@/lib/checkout-server";

function originOf(request: NextRequest) {
  const fwd = request.headers.get("x-forwarded-host");
  return fwd ? `https://${fwd}` : request.nextUrl.origin;
}

/** Card checkout page data: the session token, the card-box URL and the billing details for this cart. No secrets. */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("cart") || "";
  if (!id) return NextResponse.json({ error: "Missing basket." }, { status: 400 });
  try { return NextResponse.json(await cardSession(id, originOf(request))); }
  catch (error) {
    const status = (error as { status?: number }).status || 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Card checkout is unavailable." }, { status });
  }
}

/** A session lasts 10 minutes: the page asks for a fresh one before retrying after that. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const id = String(body.cart_id || "");
  if (!id) return NextResponse.json({ error: "Missing basket." }, { status: 400 });
  try { return NextResponse.json(await cardSession(id, originOf(request), true)); }
  catch (error) {
    const status = (error as { status?: number }).status || 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Card checkout is unavailable." }, { status });
  }
}
