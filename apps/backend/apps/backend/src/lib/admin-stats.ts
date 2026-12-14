/**
 * Read-only sales statistics for the admin Dashboard (GET /admin/stats).
 * Only PAID orders count (captured payment, not canceled). Test / preview
 * orders are excluded: example.* emails and sandbox-provider payments.
 * All maths is on GBP major units. Day boundaries are Europe/London.
 */
const TZ = "Europe/London"
const DAY = 86_400_000

export type RangeKey = "today" | "7d" | "30d" | "90d" | "ytd" | "all"
export const RANGES: RangeKey[] = ["today", "7d", "30d", "90d", "ytd", "all"]

const r2 = (n: number) => Math.round(n * 100) / 100
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ })
const monthKey = (d: Date) => dayKey(d).slice(0, 7)
const hourKey = (d: Date) => `${dayKey(d)} ${d.toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", hour12: false }).slice(0, 2)}`

function tzOffsetMs(at: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(at).map((x) => [x.type, x.value]))
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(at.getTime() / 1000) * 1000
}
/** UTC instant of 00:00 London time on a YYYY-MM-DD date. */
function londonMidnight(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number)
  const guess = new Date(Date.UTC(y, m - 1, d))
  return new Date(guess.getTime() - tzOffsetMs(guess))
}
const addDays = (ymd: string, n: number) => {
  const [y, m, d] = ymd.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

export function resolveRange(range: RangeKey, now = new Date(), firstOrder?: Date) {
  const today = dayKey(now)
  let start: Date
  let prev: { start: Date; end: Date } | null
  if (range === "today") {
    start = londonMidnight(today)
    prev = { start: londonMidnight(addDays(today, -1)), end: start }
  } else if (range === "7d" || range === "30d" || range === "90d") {
    const n = range === "7d" ? 7 : range === "30d" ? 30 : 90
    start = londonMidnight(addDays(today, -(n - 1)))
    prev = { start: londonMidnight(addDays(today, -(2 * n - 1))), end: start }
  } else if (range === "ytd") {
    const y = Number(today.slice(0, 4))
    start = londonMidnight(`${y}-01-01`)
    prev = { start: londonMidnight(`${y - 1}-01-01`), end: new Date(now.getTime() - 365 * DAY) }
  } else {
    start = firstOrder ? londonMidnight(dayKey(firstOrder)) : londonMidnight(today)
    prev = null
  }
  return { start, end: now, prev }
}

type Row = {
  id: string; created_at: Date; email: string | null; customer_id: string | null
  paid: number; refunded: number; refund_count: number; provider: string | null; tags: string[]
  country: string | null; city: string | null; ship_name: string | null
  ship_amount: number; qty: number; discount: number; fulfilled: boolean; shipped: boolean; delivered: boolean
}

const isTest = (email: string | null, provider: string | null) => /@example\.[a-z]+$/i.test(email || "") || /sandbox/i.test(provider || "")

export async function loadPaidOrders(pg: any): Promise<Row[]> {
  const { rows } = await pg.raw(`
    select o.id, o.created_at, o.email, o.customer_id, o.metadata->'shopify_tags' tags,
      coalesce((select sum(p.amount) from order_payment_collection opc join payment p on p.payment_collection_id = opc.payment_collection_id and p.deleted_at is null and p.captured_at is not null and p.canceled_at is null where opc.order_id = o.id and opc.deleted_at is null), 0) paid,
      coalesce((select sum(r.amount) from order_payment_collection opc join payment p on p.payment_collection_id = opc.payment_collection_id and p.deleted_at is null join refund r on r.payment_id = p.id and r.deleted_at is null where opc.order_id = o.id and opc.deleted_at is null), 0) refunded,
      (select count(*) from order_payment_collection opc join payment p on p.payment_collection_id = opc.payment_collection_id and p.deleted_at is null join refund r on r.payment_id = p.id and r.deleted_at is null where opc.order_id = o.id and opc.deleted_at is null) refund_count,
      (select p.provider_id from order_payment_collection opc join payment p on p.payment_collection_id = opc.payment_collection_id and p.deleted_at is null and p.captured_at is not null where opc.order_id = o.id and opc.deleted_at is null order by p.created_at limit 1) provider,
      sa.country_code country, sa.city city,
      (select sm.name from order_shipping os join order_shipping_method sm on sm.id = os.shipping_method_id and sm.deleted_at is null where os.order_id = o.id and os.version = o.version and os.deleted_at is null and os.return_id is null and os.claim_id is null and os.exchange_id is null limit 1) ship_name,
      coalesce((select sum(sm.amount) from order_shipping os join order_shipping_method sm on sm.id = os.shipping_method_id and sm.deleted_at is null where os.order_id = o.id and os.version = o.version and os.deleted_at is null and os.return_id is null and os.claim_id is null and os.exchange_id is null), 0) ship_amount,
      coalesce((select sum(oi.quantity) from order_item oi where oi.order_id = o.id and oi.version = o.version and oi.deleted_at is null), 0) qty,
      coalesce((select sum(a.amount) from order_item oi join order_line_item_adjustment a on a.item_id = oi.item_id and a.deleted_at is null where oi.order_id = o.id and oi.version = o.version and oi.deleted_at is null), 0) discount,
      exists (select 1 from order_fulfillment ofl join fulfillment f on f.id = ofl.fulfillment_id and f.deleted_at is null and f.canceled_at is null where ofl.order_id = o.id and ofl.deleted_at is null) fulfilled,
      exists (select 1 from order_fulfillment ofl join fulfillment f on f.id = ofl.fulfillment_id and f.deleted_at is null and f.canceled_at is null and f.shipped_at is not null where ofl.order_id = o.id and ofl.deleted_at is null) shipped,
      exists (select 1 from order_fulfillment ofl join fulfillment f on f.id = ofl.fulfillment_id and f.deleted_at is null and f.canceled_at is null and f.delivered_at is not null where ofl.order_id = o.id and ofl.deleted_at is null) delivered
    from "order" o left join order_address sa on sa.id = o.shipping_address_id
    where o.deleted_at is null and o.canceled_at is null and o.status <> 'canceled'`)
  return rows
    .map((r: any) => ({ ...r, created_at: new Date(r.created_at), paid: Number(r.paid), refunded: Number(r.refunded), refund_count: Number(r.refund_count), ship_amount: Number(r.ship_amount), qty: Number(r.qty), discount: Number(r.discount), tags: Array.isArray(r.tags) ? r.tags : [] }))
    .filter((r: Row) => r.paid > 0 && !isTest(r.email, r.provider))
}

const methodLabel = (provider: string | null, tags: string[]) => {
  if (provider === "pp_wallid_wallid") return "Pay by bank (Wallid)"
  if (provider === "pp_niftipay_niftipay") return "Card / crypto (NiftiPay)"
  if (tags.map((t) => String(t).toLowerCase()).includes("niftipay")) return "Card / crypto (NiftiPay, imported)"
  return provider === "pp_system_default" || !provider ? "Imported (method not recorded)" : provider
}
const shipLabel = (name: string | null, amount: number) => {
  const n = String(name || "").toLowerCase()
  if (!n) return "Unknown"
  if (n.includes("international")) return "International"
  if (n.includes("express")) return "Express"
  if (n.includes("standard")) return "Standard"
  return name as string
}
const titleCase = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase())
const custKey = (r: Row) => r.customer_id || (r.email ? r.email.toLowerCase() : r.id)

function summarise(rows: Row[], firstPaid: Map<string, Date>, start: Date, end: Date) {
  const revenue = r2(rows.reduce((s, r) => s + r.paid, 0))
  const refunds = r2(rows.reduce((s, r) => s + r.refunded, 0))
  const customers = new Set(rows.map(custKey))
  let newC = 0
  for (const c of customers) { const f = firstPaid.get(c); if (f && f >= start && f < end) newC++ }
  return {
    revenue, orders: rows.length, aov: rows.length ? r2(revenue / rows.length) : 0,
    items: rows.reduce((s, r) => s + r.qty, 0),
    customers: customers.size, new_customers: newC, returning_customers: customers.size - newC,
    refunds, refund_orders: rows.filter((r) => r.refunded > 0).length,
    net_revenue: r2(revenue - refunds),
    shipping_collected: r2(rows.reduce((s, r) => s + r.ship_amount, 0)),
    discounts: r2(rows.reduce((s, r) => s + r.discount, 0)),
  }
}

const group = <T,>(rows: Row[], key: (r: Row) => string, val: (r: Row) => T) => {
  const m = new Map<string, { label: string; orders: number; revenue: number }>()
  for (const r of rows) {
    const k = key(r); const e = m.get(k) || { label: k, orders: 0, revenue: 0 }
    e.orders++; e.revenue += r.paid; m.set(k, e)
  }
  return [...m.values()].map((e) => ({ ...e, revenue: r2(e.revenue) })).sort((a, b) => b.revenue - a.revenue)
}

export async function computeStats(pg: any, range: RangeKey) {
  const all = await loadPaidOrders(pg)
  const now = new Date()
  const first = all.length ? new Date(Math.min(...all.map((r) => +r.created_at))) : undefined
  const { start, end, prev } = resolveRange(range, now, first)
  const inRange = (r: Row, s: Date, e: Date) => r.created_at >= s && r.created_at < e
  const cur = all.filter((r) => inRange(r, start, new Date(end.getTime() + 1)))
  const prevRows = prev ? all.filter((r) => inRange(r, prev.start, prev.end)) : []

  const firstPaid = new Map<string, Date>()
  for (const r of all) { const k = custKey(r); const f = firstPaid.get(k); if (!f || r.created_at < f) firstPaid.set(k, r.created_at) }

  // ---- chart buckets ----
  const spanDays = (end.getTime() - start.getTime()) / DAY
  const gran: "hour" | "day" | "month" = range === "today" ? "hour" : range === "ytd" || (range === "all" && spanDays > 75) ? "month" : "day"
  const keyOf = gran === "hour" ? hourKey : gran === "month" ? monthKey : dayKey
  const keys: string[] = []
  if (gran === "hour") { const d = dayKey(start); for (let h = 0; h < 24; h++) keys.push(`${d} ${String(h).padStart(2, "0")}`) }
  else if (gran === "day") { for (let d = dayKey(start); d <= dayKey(end); d = addDays(d, 1)) keys.push(d) }
  else { for (let m = dayKey(start).slice(0, 7); m <= monthKey(end); ) { keys.push(m); const [y, mo] = m.split("-").map(Number); m = new Date(Date.UTC(y, mo, 1)).toISOString().slice(0, 7) } }
  const bucket = (rows: Row[]) => { const m = new Map<string, { revenue: number; orders: number }>(); for (const r of rows) { const k = keyOf(r.created_at); const e = m.get(k) || { revenue: 0, orders: 0 }; e.revenue += r.paid; e.orders++; m.set(k, e) } return m }
  const curB = bucket(cur)
  // previous period lined up by position (same bucket index)
  let prevSeries: Array<{ revenue: number; orders: number }> | null = null
  if (prev) {
    const pk: string[] = []
    if (gran === "hour") { const d = dayKey(prev.start); for (let h = 0; h < 24; h++) pk.push(`${d} ${String(h).padStart(2, "0")}`) }
    else if (gran === "day") { for (let i = 0; i < keys.length; i++) pk.push(addDays(dayKey(prev.start), i)) }
    else { for (let i = 0; i < keys.length; i++) { const [y, mo] = dayKey(prev.start).slice(0, 7).split("-").map(Number); pk.push(new Date(Date.UTC(y, mo - 1 + i, 1)).toISOString().slice(0, 7)) } }
    const pb = bucket(prevRows)
    prevSeries = pk.map((k) => ({ revenue: r2(pb.get(k)?.revenue || 0), orders: pb.get(k)?.orders || 0 }))
  }
  const series = keys.map((k, i) => ({ key: k, revenue: r2(curB.get(k)?.revenue || 0), orders: curB.get(k)?.orders || 0, prev_revenue: prevSeries?.[i]?.revenue ?? null, prev_orders: prevSeries?.[i]?.orders ?? null }))

  // ---- line-level: products / promo codes for in-range orders ----
  const ids = cur.map((r) => r.id)
  let products: any[] = [], promos: any[] = []
  if (ids.length) {
    const lines = (await pg.raw(`
      select coalesce(nullif(li.product_title,''), li.title) name, oi.quantity::float qty, (li.unit_price * oi.quantity)::float gross,
        coalesce((select sum(a.amount) from order_line_item_adjustment a where a.item_id = oi.item_id and a.deleted_at is null), 0)::float disc
      from "order" o join order_item oi on oi.order_id = o.id and oi.version = o.version and oi.deleted_at is null
      join order_line_item li on li.id = oi.item_id where o.id = any(?)`, [ids])).rows
    const pm = new Map<string, { name: string; units: number; revenue: number }>()
    for (const l of lines) { const e = pm.get(l.name) || { name: l.name, units: 0, revenue: 0 }; e.units += l.qty; e.revenue += l.gross - l.disc; pm.set(l.name, e) }
    products = [...pm.values()].map((e) => ({ ...e, revenue: r2(e.revenue) }))
    promos = (await pg.raw(`
      select trim(c.code) code, count(distinct o.id)::int orders,
        sum(a.amount / cardinality(string_to_array(upper(coalesce(a.code, 'AUTOMATIC')), ',')))::float amount
      from "order" o join order_item oi on oi.order_id = o.id and oi.version = o.version and oi.deleted_at is null
      join order_line_item_adjustment a on a.item_id = oi.item_id and a.deleted_at is null
      cross join lateral unnest(string_to_array(upper(coalesce(a.code, 'AUTOMATIC')), ',')) as c(code)
      where o.id = any(?) group by 1 order by 3 desc limit 12`, [ids])).rows.map((r: any) => ({ code: r.code, orders: r.orders, amount: r2(r.amount) }))
  }

  const fulfilment = {
    not_fulfilled: cur.filter((r) => !r.shipped && !r.delivered).length,
    shipped: cur.filter((r) => r.shipped && !r.delivered).length,
    delivered: cur.filter((r) => r.delivered).length,
  }
  const awaiting = all.filter((r) => !r.shipped && !r.delivered)
  const cc = group(cur, (r) => (r.country || "??").toUpperCase(), () => 0)
  const cities = group(cur.filter((r) => r.city), (r) => titleCase(String(r.city).trim()), () => 0)
  const discounted = cur.filter((r) => r.discount > 0)

  return {
    range, generated_at: now.toISOString(), currency: "gbp", granularity: gran,
    period: { start: start.toISOString(), end: end.toISOString() },
    previous_period: prev ? { start: prev.start.toISOString(), end: prev.end.toISOString() } : null,
    current: summarise(cur, firstPaid, start, new Date(end.getTime() + 1)),
    previous: prev ? summarise(prevRows, firstPaid, prev.start, prev.end) : null,
    series,
    top_products_by_revenue: [...products].sort((a, b) => b.revenue - a.revenue).slice(0, 10),
    top_products_by_units: [...products].sort((a, b) => b.units - a.units).slice(0, 10),
    fulfilment,
    awaiting_dispatch: { orders: awaiting.length, oldest: awaiting.length ? new Date(Math.min(...awaiting.map((r) => +r.created_at))).toISOString() : null },
    payment_methods: group(cur, (r) => methodLabel(r.provider, r.tags), () => 0),
    discounts: { orders_with_discount: discounted.length, share: cur.length ? r2((discounted.length / cur.length) * 100) : 0, total: r2(discounted.reduce((s, r) => s + r.discount, 0)), codes: promos },
    shipping_methods: group(cur, (r) => shipLabel(r.ship_name, r.ship_amount), () => 0),
    countries: cc.slice(0, 10),
    cities: cities.slice(0, 10),
    notes: "Revenue = captured payments on non-canceled orders (GBP, no VAT). Test orders (example.* emails, sandbox payments) excluded.",
  }
}
