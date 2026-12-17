import { NextRequest, NextResponse } from "next/server";
import { cardFrame, cardSession } from "@/lib/checkout-server";

function originOf(request: NextRequest) {
  const fwd = request.headers.get("x-forwarded-host");
  return fwd ? `https://${fwd}` : request.nextUrl.origin;
}

/** Card checkout data. Without a basket: just the card box's address, so the box can open the moment "card" is picked.
 *  With ?cart=: the session token, the box address, the express (wallet) link and the billing details for that basket. No secrets. */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("cart") || "";
  if (!id) {
    try { return NextResponse.json(await cardFrame()); }
    catch { return NextResponse.json({ error: "Card checkout is unavailable." }, { status: 404 }); }
  }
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
