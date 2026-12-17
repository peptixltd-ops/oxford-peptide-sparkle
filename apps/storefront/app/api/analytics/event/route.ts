import { NextRequest, NextResponse } from "next/server";
import { medusa } from "@/lib/medusa";

export const dynamic = "force-dynamic";

/** Same-origin collector. Forwards to Medusa and never returns an error to the browser. */
export async function POST(request: NextRequest) {
  try {
    const raw = await request.text();
    if (raw && raw.length <= 8000) {
      const body = JSON.parse(raw) as unknown;
      const ip = (request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown").split(",")[0].trim();
      await medusa("/store/analytics/events", {
        method: "POST",
        body,
        headers: {
          "user-agent": request.headers.get("user-agent") || "",
          "x-analytics-client-ip": ip.slice(0, 64),
        },
      });
    }
  } catch {
    /* A tracking failure must not affect the shopper. */
  }
  return NextResponse.json({ ok: true });
}
