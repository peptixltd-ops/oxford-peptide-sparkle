import {
  allowAnalyticsIp,
  assessAnalyticsPayload,
  isBotUserAgent,
  isIgnoredAnalyticsPath,
} from "../ingest"
import {
  buildAnalyticsDashboard,
  lifetimeValue,
  londonDayKey,
  percentChange,
  trafficSource,
  type DashboardEvent,
  type DashboardOrder,
} from "../metrics"

const CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
const SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"

const actor = { visitor_id: "11111111-1111-4111-8111-111111111111", session_id: "22222222-2222-4222-8222-222222222222" }

describe("bot and path filtering", () => {
  it("drops common crawlers and keeps real browsers", () => {
    expect(isBotUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(true)
    expect(isBotUserAgent("Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)")).toBe(true)
    expect(isBotUserAgent("curl/8.7.1")).toBe(true)
    expect(isBotUserAgent("WhatsApp/2.23.20.0")).toBe(true)
    expect(isBotUserAgent(CHROME)).toBe(false)
    expect(isBotUserAgent(SAFARI)).toBe(false)
    expect(isBotUserAgent("")).toBe(false)
    expect(isBotUserAgent(null)).toBe(false)
  })

  it("ignores API and static paths and keeps shopper pages", () => {
    expect(isIgnoredAnalyticsPath("/api")).toBe(true)
    expect(isIgnoredAnalyticsPath("/api/cart")).toBe(true)
    expect(isIgnoredAnalyticsPath("/_next/static/chunks/app.js")).toBe(true)
    expect(isIgnoredAnalyticsPath("/favicon.ico")).toBe(true)
    expect(isIgnoredAnalyticsPath("/fonts/Inter-latin.woff2")).toBe(true)
    expect(isIgnoredAnalyticsPath("/products/retatrutide")).toBe(false)
    expect(isIgnoredAnalyticsPath("/checkout")).toBe(false)
    expect(isIgnoredAnalyticsPath("/apiculture")).toBe(false)
  })

  it("ignores a bot before it can be stored and rejects unsafe payloads", () => {
    const page = { ...actor, event_type: "page_view", path: "/shop" }
    expect(assessAnalyticsPayload(page, "Mozilla/5.0 (compatible; Googlebot/2.1)")).toEqual({ action: "ignore", reason: "bot" })
    expect(assessAnalyticsPayload({ ...page, path: "/api/cart" }, CHROME)).toEqual({ action: "ignore", reason: "path" })
    expect(assessAnalyticsPayload({ ...page, path: "/shop" }, CHROME).action).toBe("accept")
    expect(assessAnalyticsPayload({ ...page, visitor_id: "short" }, CHROME).action).toBe("reject")
    expect(assessAnalyticsPayload({ ...actor, event_type: "add_to_cart", product_id: "retatrutide", variant_id: "10mg", quantity: 0, value: 50 }, CHROME).action).toBe("reject")
    expect(assessAnalyticsPayload({ ...actor, event_type: "add_to_cart", product_id: "retatrutide", variant_id: "10mg", quantity: 2, value: -1 }, CHROME).action).toBe("reject")
    const accepted = assessAnalyticsPayload(
      { ...actor, event_type: "add_to_cart", product_id: "retatrutide", variant_id: "10mg", quantity: 2, value: 100 },
      CHROME,
    )
    expect(accepted).toMatchObject({ action: "accept", event: { event_type: "add_to_cart", quantity: 2, value_gbp: 100, product_id: "retatrutide" } })
  })

  it("rate-limits an address after 120 events in a minute", () => {
    const ip = "203.0.113.10"
    const start = Date.UTC(2026, 11, 17, 12, 0, 0)
    for (let i = 0; i < 120; i++) expect(allowAnalyticsIp(ip, start + i)).toBe(true)
    expect(allowAnalyticsIp(ip, start + 121)).toBe(false)
    expect(allowAnalyticsIp(ip, start + 60_001)).toBe(true)
  })
})

describe("Europe/London daily bucketing", () => {
  it("keeps winter evenings on the same London day and rolls summer evenings forward", () => {
    expect(londonDayKey("2026-01-15T23:30:00Z")).toBe("2026-01-15")
    expect(londonDayKey("2026-06-15T22:30:00Z")).toBe("2026-06-15")
    expect(londonDayKey("2026-06-15T23:30:00Z")).toBe("2026-06-16")
    expect(londonDayKey("2026-12-17T00:30:00Z")).toBe("2026-12-17")
  })

  it("fills every London day in the range, including days with no traffic", () => {
    const events: DashboardEvent[] = [
      { event_type: "page_view", visitor_id: "v1", session_id: "s1", path: "/shop", created_at: "2026-06-15T22:30:00Z" },
      { event_type: "page_view", visitor_id: "v2", session_id: "s2", path: "/shop", created_at: "2026-06-15T23:30:00Z" },
    ]
    const dashboard = buildAnalyticsDashboard({
      start: new Date("2026-06-14T23:00:00Z"),
      end: new Date("2026-06-16T21:00:00Z"),
      hasPrevious: false,
      events,
      previousEvents: [],
      orders: [{ id: "o1", created_at: "2026-06-15T23:30:00Z", email: "a@peptides.test", paid: 40 }],
    })
    expect(dashboard.daily.map((day) => day.date)).toEqual(["2026-06-15", "2026-06-16"])
    expect(dashboard.daily[0]).toMatchObject({ page_hits: 1, unique_visitors: 1, paid_orders: 0, revenue_gbp: 0 })
    expect(dashboard.daily[1]).toMatchObject({ page_hits: 1, unique_visitors: 1, paid_orders: 1, revenue_gbp: 40, conversion_rate: 100 })
  })
})

describe("funnel conversion", () => {
  const events: DashboardEvent[] = [
    { event_type: "page_view", visitor_id: "v1", session_id: "s1", path: "/products/retatrutide", utm_source: "google", utm_medium: "cpc", created_at: "2026-12-17T10:00:00Z" },
    { event_type: "add_to_cart", visitor_id: "v1", session_id: "s1", created_at: "2026-12-17T10:01:00Z" },
    { event_type: "add_to_cart", visitor_id: "v1", session_id: "s1", created_at: "2026-12-17T10:02:00Z" },
    { event_type: "reached_checkout", visitor_id: "v1", session_id: "s1", path: "/checkout", created_at: "2026-12-17T10:03:00Z" },
    { event_type: "page_view", visitor_id: "v2", session_id: "s2", path: "/shop", referrer: "https://www.bing.com/search?q=peptides", created_at: "2026-12-17T11:00:00Z" },
    { event_type: "page_view", visitor_id: "v2", session_id: "s3", path: "/shop", created_at: "2026-12-17T12:00:00Z" },
    { event_type: "add_to_cart", visitor_id: "v2", session_id: "s2", created_at: "2026-12-17T11:05:00Z" },
    { event_type: "page_view", visitor_id: "v3", session_id: "s4", path: "/", referrer: "https://oxfordresearchpeptides.com/shop", created_at: "2026-12-17T12:30:00Z" },
    { event_type: "add_to_cart", visitor_id: "v4", session_id: "s5", created_at: "2026-12-17T13:00:00Z" },
  ]

  it("computes visitor, session and step rates from the same rows", () => {
    const dashboard = buildAnalyticsDashboard({
      start: new Date("2026-12-17T00:00:00Z"),
      end: new Date("2026-12-17T23:00:00Z"),
      hasPrevious: true,
      events,
      previousEvents: [
        { event_type: "page_view", visitor_id: "p1", session_id: "ps1", path: "/", created_at: "2026-12-16T10:00:00Z" },
        { event_type: "page_view", visitor_id: "p2", session_id: "ps2", path: "/", created_at: "2026-12-16T11:00:00Z" },
      ],
      orders: [{ id: "ord_1", created_at: "2026-12-17T15:00:00Z", customer_id: "cus_1", email: "buyer@peptides.test", paid: 80 }],
    })

    expect(dashboard.traffic).toMatchObject({
      page_hits: 4,
      unique_visitors: 4,
      sessions: 5,
      page_hits_change_pct: 100,
      unique_visitors_change_pct: 100,
    })
    expect(dashboard.funnel.add_to_cart).toEqual({ sessions: 3, events: 4, visitors: 3, pct_of_visitors: 75 })
    expect(dashboard.funnel.reached_checkout).toEqual({
      sessions: 1,
      events: 1,
      visitors: 1,
      pct_of_visitors: 25,
      pct_of_add_to_cart: 33.3,
    })
    expect(dashboard.funnel.paid_orders).toBe(1)
    expect(dashboard.funnel.overall_conversion_rate).toBe(25)
    expect(dashboard.funnel.checkout_completion_rate).toBe(100)
    expect(dashboard.top_pages[0]).toMatchObject({ path: "/shop", page_hits: 2, unique_visitors: 1 })
    expect(dashboard.top_sources.map((row) => row.source)).toEqual(expect.arrayContaining(["google / cpc", "bing.com", "Direct"]))
    expect(percentChange(4, 0)).toBeNull()
    expect(trafficSource("google", "cpc", null)).toBe("google / cpc")
    expect(trafficSource(null, null, "https://oxfordresearchpeptides.com/shop")).toBe("Direct")
  })
})

describe("customer lifetime value", () => {
  it("splits overall LTV into repeat buyers and one-time buyers", () => {
    const orders: DashboardOrder[] = [
      { id: "a1", created_at: "2026-01-02T10:00:00Z", customer_id: "cus_a", email: "a@peptides.test", paid: 40 },
      { id: "a2", created_at: "2026-02-02T10:00:00Z", customer_id: "cus_a", email: "a@peptides.test", paid: 60 },
      { id: "b1", created_at: "2026-03-02T10:00:00Z", email: "b@peptides.test", paid: 50 },
      { id: "c1", created_at: "2026-04-02T10:00:00Z", email: "C@Peptides.Test", paid: 10 },
    ]
    expect(lifetimeValue(orders)).toEqual({
      paid_revenue_gbp: 160,
      paid_orders: 4,
      aov_gbp: 40,
      repeat_customer_rate_pct: 33.3,
      ltv_gbp: 53.33,
      ltv_repeat_gbp: 100,
      ltv_one_time_gbp: 30,
      customers: 3,
      repeat_customers: 1,
      one_time_customers: 2,
    })
  })

  it("treats the same email with different capitalisation as one buyer", () => {
    const value = lifetimeValue([
      { id: "e1", created_at: "2026-05-01T10:00:00Z", email: "Repeat@Peptides.test", paid: 20 },
      { id: "e2", created_at: "2026-06-01T10:00:00Z", email: "repeat@peptides.test", paid: 30 },
    ])
    expect(value.customers).toBe(1)
    expect(value.repeat_customers).toBe(1)
    expect(value.ltv_gbp).toBe(50)
    expect(value.ltv_repeat_gbp).toBe(50)
    expect(value.one_time_customers).toBe(0)
  })
})
