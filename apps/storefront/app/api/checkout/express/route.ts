import { NextRequest, NextResponse } from "next/server";
import { cardSession, prepareExpressCart } from "@/lib/checkout-server";

function originOf(request: NextRequest) {
  const fwd = request.headers.get("x-forwarded-host");
  return fwd ? `https://${fwd}` : request.nextUrl.origin;
}

/** Express button (Apple Pay / Google Pay): a basket for these lines + a card session, answered with the express page link. */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const cart = await prepareExpressCart(body.lines, body.discountCodes);
    const s = await cardSession(cart.id, originOf(request), false, true);
    if (!s.wallet_url) throw new Error("Express checkout is unavailable right now.");
    return NextResponse.json({ cart_id: cart.id, wallet_url: s.wallet_url, amount: s.amount });
  } catch (error) {
    const status = (error as { status?: number }).status || 400;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Express checkout is unavailable right now." }, { status });
  }
}
