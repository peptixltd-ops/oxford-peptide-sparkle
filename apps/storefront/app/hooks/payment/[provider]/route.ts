import { NextRequest, NextResponse } from "next/server";

const ALLOWED = new Set(["niftipay_niftipay", "wallid_wallid"]);
const BACKEND = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";

/** Public webhook endpoint (staging tunnel only exposes the storefront). Forwards the raw body + signature headers to Medusa. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!ALLOWED.has(provider)) return NextResponse.json({ error: "unknown provider" }, { status: 404 });
  const body = await request.text();
  const headers: Record<string, string> = { "content-type": request.headers.get("content-type") || "application/json" };
  for (const h of ["x-timestamp", "x-signature", "x-webhook-id", "x-wallid-signature", "x-webhook-signature", "x-webhook-timestamp", "x-webhook-event-count"]) { const v = request.headers.get(h); if (v) headers[h] = v; }
  const r = await fetch(`${BACKEND}/hooks/payment/${provider}`, { method: "POST", headers, body });
  return new NextResponse(await r.text(), { status: r.status });
}
