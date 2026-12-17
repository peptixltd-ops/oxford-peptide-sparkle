/**
 * Pure traffic, funnel, and lifetime-value maths for the admin dashboard.
 * Day boundaries are Europe/London. Callers pass already-filtered rows.
 */

export const ANALYTICS_TIME_ZONE = "Europe/London"

export type AnalyticsEventType = "page_view" | "add_to_cart" | "reached_checkout"

export type DashboardEvent = {
  event_type: string
  visitor_id: string
  session_id: string
  path?: string | null
  referrer?: string | null
  utm_source?: string | null
  utm_medium?: string | null
  utm_campaign?: string | null
  created_at: Date | string
}

export type DashboardOrder = {
  id: string
  created_at: Date | string
  email?: string | null
  customer_id?: string | null
  paid: number
}

export type DailyPoint = {
  date: string
  page_hits: number
  unique_visitors: number
  add_to_carts: number
  reached_checkouts: number
  paid_orders: number
  conversion_rate: number
  revenue_gbp: number
}

export type AnalyticsDashboard = {
  traffic: {
    page_hits: number
    unique_visitors: number
    sessions: number
    page_hits_change_pct: number | null
    unique_visitors_change_pct: number | null
    sessions_change_pct: number | null
  }
  funnel: {
    unique_visitors: number
    add_to_cart: { sessions: number; events: number; visitors: number; pct_of_visitors: number }
    reached_checkout: {
      sessions: number
      events: number
      visitors: number
      pct_of_visitors: number
      pct_of_add_to_cart: number
    }
    paid_orders: number
    overall_conversion_rate: number
    checkout_completion_rate: number
  }
  revenue: {
    paid_revenue_gbp: number
    paid_orders: number
    aov_gbp: number
    repeat_customer_rate_pct: number
    ltv_gbp: number
    ltv_repeat_gbp: number
    ltv_one_time_gbp: number
    customers: number
    repeat_customers: number
    one_time_customers: number
  }
  daily: DailyPoint[]
  top_pages: Array<{ path: string; page_hits: number; unique_visitors: number }>
  top_sources: Array<{ source: string; page_hits: number; unique_visitors: number }>
}

const OWN_HOST = /(^|\.)oxfordresearchpeptides\.com$|^localhost$|^127\.0\.0\.1$/i

export const round1 = (n: number) => Math.round(n * 10) / 10
export const round2 = (n: number) => Math.round(n * 100) / 100

export function percentChange(current: number, previous: number | null): number | null {
  if (previous == null) return null
  if (previous === 0) return current === 0 ? 0 : null
  return round1(((current - previous) / previous) * 100)
}

const rate = (numerator: number, denominator: number) => (denominator > 0 ? round1((numerator / denominator) * 100) : 0)

export function londonDayKey(input: Date | string): string {
  const date = input instanceof Date ? input : new Date(input)
  return date.toLocaleDateString("en-CA", { timeZone: ANALYTICS_TIME_ZONE })
}

const addDays = (ymd: string, n: number) => {
  const [y, m, d] = ymd.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

export function londonDaysInclusive(start: Date, end: Date): string[] {
  const last = londonDayKey(end)
  const days: string[] = []
  for (let day = londonDayKey(start), guard = 0; day <= last && guard < 4000; day = addDays(day, 1), guard++) {
    days.push(day)
  }
  return days.length ? days : [last]
}

export function normalisePath(path: string | null | undefined): string {
  const raw = String(path || "/").split("?")[0].split("#")[0].trim() || "/"
  if (raw.length > 1 && raw.endsWith("/")) return raw.slice(0, -1)
  return raw || "/"
}

/** Acquisition source for a page view: campaign source, otherwise the external referrer host. */
export function trafficSource(utmSource: string | null | undefined, utmMedium: string | null | undefined, referrer: string | null | undefined): string {
  const source = String(utmSource || "").trim()
  const medium = String(utmMedium || "").trim()
  if (source) return (medium ? `${source} / ${medium}` : source).slice(0, 160)
  const ref = String(referrer || "").trim()
  if (!ref) return "Direct"
  try {
    const host = new URL(ref).hostname.replace(/^www\./i, "")
    if (!host || OWN_HOST.test(host)) return "Direct"
    return host.slice(0, 160)
  } catch {
    return "Direct"
  }
}

function at(input: Date | string) {
  return input instanceof Date ? input : new Date(input)
}

function customerKey(order: DashboardOrder) {
  if (order.customer_id) return `id:${order.customer_id}`
  const email = String(order.email || "").trim().toLowerCase()
  if (email) return `email:${email}`
  return `order:${order.id}`
}

type TrafficCounts = { pageHits: number; uniqueVisitors: number; sessions: number }

function countTraffic(events: DashboardEvent[]): TrafficCounts {
  const visitors = new Set<string>()
  const sessions = new Set<string>()
  let pageHits = 0
  for (const event of events) {
    if (event.visitor_id) visitors.add(event.visitor_id)
    if (event.session_id) sessions.add(event.session_id)
    if (event.event_type === "page_view") pageHits++
  }
  return { pageHits, uniqueVisitors: visitors.size, sessions: sessions.size }
}

function stepCounts(events: DashboardEvent[], type: AnalyticsEventType) {
  const visitors = new Set<string>()
  const sessions = new Set<string>()
  let total = 0
  for (const event of events) {
    if (event.event_type !== type) continue
    total++
    if (event.visitor_id) visitors.add(event.visitor_id)
    if (event.session_id) sessions.add(event.session_id)
  }
  return { events: total, visitors: visitors.size, sessions: sessions.size }
}

export function lifetimeValue(orders: DashboardOrder[]) {
  const byCustomer = new Map<string, { orders: number; revenue: number }>()
  let revenue = 0
  for (const order of orders) {
    const paid = Number.isFinite(order.paid) ? order.paid : 0
    revenue += paid
    const key = customerKey(order)
    const row = byCustomer.get(key) || { orders: 0, revenue: 0 }
    row.orders++
    row.revenue += paid
    byCustomer.set(key, row)
  }
  let repeatCustomers = 0
  let repeatRevenue = 0
  let oneTimeCustomers = 0
  let oneTimeRevenue = 0
  for (const row of byCustomer.values()) {
    if (row.orders >= 2) {
      repeatCustomers++
      repeatRevenue += row.revenue
    } else {
      oneTimeCustomers++
      oneTimeRevenue += row.revenue
    }
  }
  const customers = byCustomer.size
  const paidOrders = orders.length
  return {
    paid_revenue_gbp: round2(revenue),
    paid_orders: paidOrders,
    aov_gbp: paidOrders ? round2(revenue / paidOrders) : 0,
    repeat_customer_rate_pct: rate(repeatCustomers, customers),
    ltv_gbp: customers ? round2(revenue / customers) : 0,
    ltv_repeat_gbp: repeatCustomers ? round2(repeatRevenue / repeatCustomers) : 0,
    ltv_one_time_gbp: oneTimeCustomers ? round2(oneTimeRevenue / oneTimeCustomers) : 0,
    customers,
    repeat_customers: repeatCustomers,
    one_time_customers: oneTimeCustomers,
  }
}

export function buildAnalyticsDashboard(input: {
  start: Date
  end: Date
  hasPrevious: boolean
  events: DashboardEvent[]
  previousEvents: DashboardEvent[]
  orders: DashboardOrder[]
}): AnalyticsDashboard {
  const traffic = countTraffic(input.events)
  const previousTraffic = input.hasPrevious ? countTraffic(input.previousEvents) : null
  const visitors = traffic.uniqueVisitors
  const added = stepCounts(input.events, "add_to_cart")
  const checkout = stepCounts(input.events, "reached_checkout")
  const revenue = lifetimeValue(input.orders)

  const days = londonDaysInclusive(input.start, input.end)
  const buckets = new Map<string, { hits: number; visitors: Set<string>; adds: number; checkouts: number; orders: number; revenue: number }>()
  for (const day of days) buckets.set(day, { hits: 0, visitors: new Set(), adds: 0, checkouts: 0, orders: 0, revenue: 0 })
  const bucketFor = (when: Date | string) => buckets.get(londonDayKey(when))

  for (const event of input.events) {
    const bucket = bucketFor(event.created_at)
    if (!bucket) continue
    if (event.visitor_id) bucket.visitors.add(event.visitor_id)
    if (event.event_type === "page_view") bucket.hits++
    else if (event.event_type === "add_to_cart") bucket.adds++
    else if (event.event_type === "reached_checkout") bucket.checkouts++
  }
  for (const order of input.orders) {
    const bucket = bucketFor(order.created_at)
    if (!bucket) continue
    bucket.orders++
    bucket.revenue += Number.isFinite(order.paid) ? order.paid : 0
  }

  const pages = new Map<string, { hits: number; visitors: Set<string> }>()
  const sources = new Map<string, { hits: number; visitors: Set<string> }>()
  for (const event of input.events) {
    if (event.event_type !== "page_view") continue
    const path = normalisePath(event.path)
    const page = pages.get(path) || { hits: 0, visitors: new Set<string>() }
    page.hits++
    if (event.visitor_id) page.visitors.add(event.visitor_id)
    pages.set(path, page)

    const source = trafficSource(event.utm_source, event.utm_medium, event.referrer)
    const src = sources.get(source) || { hits: 0, visitors: new Set<string>() }
    src.hits++
    if (event.visitor_id) src.visitors.add(event.visitor_id)
    sources.set(source, src)
  }

  const rank = <T extends { hits: number; visitors: Set<string> }>(map: Map<string, T>, label: (key: string) => Record<string, string>) =>
    [...map.entries()]
      .sort((a, b) => b[1].hits - a[1].hits || b[1].visitors.size - a[1].visitors.size || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([key, row]) => ({ ...label(key), page_hits: row.hits, unique_visitors: row.visitors.size }))

  return {
    traffic: {
      page_hits: traffic.pageHits,
      unique_visitors: visitors,
      sessions: traffic.sessions,
      page_hits_change_pct: percentChange(traffic.pageHits, previousTraffic ? previousTraffic.pageHits : null),
      unique_visitors_change_pct: percentChange(visitors, previousTraffic ? previousTraffic.uniqueVisitors : null),
      sessions_change_pct: percentChange(traffic.sessions, previousTraffic ? previousTraffic.sessions : null),
    },
    funnel: {
      unique_visitors: visitors,
      add_to_cart: {
        sessions: added.sessions,
        events: added.events,
        visitors: added.visitors,
        pct_of_visitors: rate(added.visitors, visitors),
      },
      reached_checkout: {
        sessions: checkout.sessions,
        events: checkout.events,
        visitors: checkout.visitors,
        pct_of_visitors: rate(checkout.visitors, visitors),
        pct_of_add_to_cart: rate(checkout.sessions, added.sessions),
      },
      paid_orders: revenue.paid_orders,
      overall_conversion_rate: rate(revenue.paid_orders, visitors),
      checkout_completion_rate: rate(revenue.paid_orders, checkout.sessions),
    },
    revenue,
    daily: days.map((date) => {
      const bucket = buckets.get(date)!
      return {
        date,
        page_hits: bucket.hits,
        unique_visitors: bucket.visitors.size,
        add_to_carts: bucket.adds,
        reached_checkouts: bucket.checkouts,
        paid_orders: bucket.orders,
        conversion_rate: rate(bucket.orders, bucket.visitors.size),
        revenue_gbp: round2(bucket.revenue),
      }
    }),
    top_pages: rank(pages, (path) => ({ path })) as AnalyticsDashboard["top_pages"],
    top_sources: rank(sources, (source) => ({ source })) as AnalyticsDashboard["top_sources"],
  }
}
