import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { loadPaidOrders, parseCustomRange, resolveRange, type RangeKey } from "../../../../lib/admin-stats"
import { buildAnalyticsDashboard, type DashboardEvent, type DashboardOrder } from "../../../../modules/analytics/metrics"

const PRESETS = new Set(["today", "7d", "30d", "90d", "all"])

type EventRow = {
  event_type: string
  visitor_id: string
  session_id: string
  path: string | null
  referrer: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  created_at: Date | string
}

function missingTable(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  return /storefront_event/i.test(message) && /does not exist|42P01/i.test(message)
}

/**
 * GET /admin/analytics/dashboard?range=today|7d|30d|90d|all
 * GET /admin/analytics/dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD
 * Traffic is bucketed in Europe/London. Paid orders stay the source of revenue and LTV.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const now = new Date()
  const from = req.query.from
  const to = req.query.to
  const hasDates = String(from || "").trim() && String(to || "").trim()
  let range: RangeKey = "30d"
  let custom: { from: string; to: string } | undefined
  if (hasDates) {
    const parsed = parseCustomRange(from, to, now)
    if (!parsed.ok) {
      res.status(400).json({ message: parsed.error })
      return
    }
    range = "custom"
    custom = parsed.value
  } else {
    const asked = String(req.query.range || "30d")
    range = PRESETS.has(asked) ? (asked as RangeKey) : "30d"
  }

  const pg = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const orders = await loadPaidOrders(pg)
  const paid: DashboardOrder[] = orders.map((order) => ({
    id: order.id,
    created_at: order.created_at,
    email: order.email,
    customer_id: order.customer_id,
    paid: order.paid,
  }))

  let trackingReady = true
  let trackingStartedAt: string | null = null
  let eventRows: EventRow[] = []
  try {
    const started = await pg.raw(`select min(created_at) as started_at from storefront_event where deleted_at is null`)
    const rawStarted = started.rows?.[0]?.started_at
    trackingStartedAt = rawStarted ? new Date(rawStarted).toISOString() : null
  } catch (error) {
    if (!missingTable(error)) throw error
    trackingReady = false
  }

  const earliestStamp = [
    trackingStartedAt ? new Date(trackingStartedAt).getTime() : undefined,
    paid.length ? Math.min(...paid.map((order) => new Date(order.created_at).getTime())) : undefined,
  ].filter((value): value is number => typeof value === "number" && Number.isFinite(value))
  const earliest = earliestStamp.length ? new Date(Math.min(...earliestStamp)) : undefined
  const window = resolveRange(range, now, earliest, custom)
  const previous = window.prev

  if (trackingReady) {
    try {
      const since = previous ? previous.start : window.start
      const loaded = await pg.raw(
        `select event_type, visitor_id, session_id, path, referrer, utm_source, utm_medium, utm_campaign, created_at
         from storefront_event
         where deleted_at is null and created_at >= ? and created_at <= ?`,
        [since, window.end],
      )
      eventRows = loaded.rows || []
    } catch (error) {
      if (!missingTable(error)) throw error
      trackingReady = false
      eventRows = []
    }
  }

  const inCurrent = (when: Date | string) => {
    const time = new Date(when).getTime()
    return time >= window.start.getTime() && time <= window.end.getTime()
  }
  const inPrevious = (when: Date | string) => {
    if (!previous) return false
    const time = new Date(when).getTime()
    return time >= previous.start.getTime() && time < previous.end.getTime()
  }
  const asEvent = (row: EventRow): DashboardEvent => ({
    event_type: row.event_type,
    visitor_id: row.visitor_id,
    session_id: row.session_id,
    path: row.path,
    referrer: row.referrer,
    utm_source: row.utm_source,
    utm_medium: row.utm_medium,
    utm_campaign: row.utm_campaign,
    created_at: row.created_at,
  })

  const dashboard = buildAnalyticsDashboard({
    start: window.start,
    end: window.end,
    hasPrevious: Boolean(previous),
    events: eventRows.filter((row) => inCurrent(row.created_at)).map(asEvent),
    previousEvents: eventRows.filter((row) => inPrevious(row.created_at)).map(asEvent),
    orders: paid.filter((order) => inCurrent(order.created_at)),
  })

  res.json({
    range,
    generated_at: now.toISOString(),
    tracking_ready: trackingReady,
    tracking_started_at: trackingStartedAt,
    currency: "GBP",
    period: { start: window.start.toISOString(), end: window.end.toISOString() },
    previous_period: previous ? { start: previous.start.toISOString(), end: previous.end.toISOString() } : null,
    ...dashboard,
  })
}
