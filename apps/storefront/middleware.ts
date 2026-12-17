import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { unpublishedResearchRedirect } from "@/lib/retired-research";

const RETIRED = /^\/products\/(?:orp[-_])?semaglutide(?:[-_].*)?$/i;
const SITE_ORIGIN = "https://oxfordresearchpeptides.com";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (RETIRED.test(pathname)) {
    // Use the canonical origin. Building the redirect from request.url can emit
    // https://localhost:3000/shop because next start binds to 127.0.0.1.
    return NextResponse.redirect(new URL("/shop", SITE_ORIGIN), 301);
  }
  const researchDest = unpublishedResearchRedirect(pathname);
  if (researchDest) {
    return NextResponse.redirect(new URL(researchDest, SITE_ORIGIN), 301);
  }
  const response = NextResponse.next();
  if (process.env.NEXT_PUBLIC_STAGING === "true") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
