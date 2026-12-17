import { NextRequest, NextResponse } from "next/server";

/**
 * Visitor country for defaults (dial code). Edge headers first (Cloudflare / Vercel / proxy),
 * then a free keyless lookup by client IP, server-side. Falls back to GB. No IPs are stored.
 */
const cache = new Map<string, { c: string; t: number }>();
const ISO2 = /^[A-Z]{2}$/;

async function lookup(ip: string): Promise<string | null> {
  const hit = cache.get(ip);
  if (hit && Date.now() - hit.t < 6 * 3600_000) return hit.c;
  const sources: Array<[string, (r: Response) => Promise<string | undefined>]> = [
    [`https://api.country.is/${encodeURIComponent(ip)}`, async (r) => (await r.json())?.country],
    [`https://ipapi.co/${encodeURIComponent(ip)}/country/`, async (r) => (await r.text()).trim()],
  ];
  for (const [url, read] of sources) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(2500), cache: "no-store" });
      if (!r.ok) continue;
      const c = String((await read(r)) || "").toUpperCase();
      if (ISO2.test(c)) { cache.set(ip, { c, t: Date.now() }); return c; }
    } catch { /* try next */ }
  }
  return null;
}

export async function GET(request: NextRequest) {
  const h = request.headers;
  const edge = (h.get("cf-ipcountry") || h.get("x-vercel-ip-country") || h.get("x-country-code") || "").toUpperCase();
  if (ISO2.test(edge) && edge !== "XX") return NextResponse.json({ country: edge, source: "edge" });
  const ip = (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "";
  const isPrivate = !ip || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1|fc|fd|fe80)/i.test(ip);
  const c = isPrivate ? null : await lookup(ip);
  return NextResponse.json({ country: c || "GB", source: c ? "ip" : "fallback" });
}
