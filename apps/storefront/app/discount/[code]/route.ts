import { NextRequest, NextResponse } from "next/server";
import { normaliseDiscountCode } from "@orp/config/discounts";

/** Public storefront origin. `request.url` is http(s)://localhost:3000 behind Caddy and must not be used for redirects. */
const PUBLIC_ORIGIN = "https://oxfordresearchpeptides.com";

export async function GET(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const normalised = normaliseDiscountCode(code);
  // During the public BLACKFRIDAY30 window the shop/checkout already auto-applies
  // that offer and rejects a second code, so land on /shop with no query.
  // After the promo, pass the path code through so welcome/Saved10/etc. still apply.
  const promoOn = String(process.env.BFCM_PUBLIC_PROMO_MODE || "").toLowerCase();
  const promoLive = promoOn === "on" || promoOn === "1" || promoOn === "live" || promoOn === "true";
  const url = new URL("/shop", PUBLIC_ORIGIN);
  if (normalised && !promoLive) url.searchParams.set("discount", normalised);
  return NextResponse.redirect(url, 302);
}
