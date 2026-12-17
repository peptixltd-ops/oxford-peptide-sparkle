import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ANALYTICS_MODULE } from "../../../../modules/analytics"
import { allowAnalyticsIp, assessAnalyticsPayload, isBotUserAgent } from "../../../../modules/analytics/ingest"

type AnalyticsService = {
  listStorefrontEvents: (
    filters: { session_id: string; event_type: string },
    config?: { take?: number },
  ) => Promise<Array<{ id: string }>>
  createStorefrontEvents: (data: Record<string, unknown>) => Promise<unknown>
}

function clientIp(req: MedusaRequest) {
  const header = req.headers["x-analytics-client-ip"] || req.headers["x-forwarded-for"] || ""
  return String(header).split(",")[0].trim().slice(0, 64) || "unknown"
}

/** POST /store/analytics/events — first-party storefront traffic. Never stores a bot hit. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const userAgent = String(req.headers["user-agent"] || "")
  if (isBotUserAgent(userAgent)) {
    res.json({ ok: true, ignored: "bot" })
    return
  }
  if (!allowAnalyticsIp(clientIp(req))) {
    res.status(429).json({ ok: false, error: "Too many events." })
    return
  }
  const assessed = assessAnalyticsPayload(req.body, userAgent)
  if (assessed.action === "ignore") {
    res.json({ ok: true, ignored: assessed.reason })
    return
  }
  if (assessed.action === "reject") {
    res.status(400).json({ ok: false, error: assessed.error })
    return
  }

  const analytics = req.scope.resolve(ANALYTICS_MODULE) as unknown as AnalyticsService
  try {
    if (assessed.event.event_type === "reached_checkout") {
      const existing = await analytics.listStorefrontEvents(
        { session_id: assessed.event.session_id, event_type: "reached_checkout" },
        { take: 1 },
      )
      if (existing.length) {
        res.json({ ok: true, deduped: true })
        return
      }
    }
    await analytics.createStorefrontEvents({ ...assessed.event })
    res.json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (/storefront_event/i.test(message) && /does not exist|42P01/i.test(message)) {
      res.status(503).json({ ok: false, error: "Analytics storage is not ready." })
      return
    }
    res.status(500).json({ ok: false, error: "Could not record the event." })
  }
}
