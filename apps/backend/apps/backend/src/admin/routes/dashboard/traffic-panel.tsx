"use client"

import { Badge, Button, Container, Heading, Text } from "@medusajs/ui"
import { useEffect, useMemo, useState } from "react"

type DailyPoint = {
  date: string
  page_hits: number
  unique_visitors: number
  add_to_carts: number
  reached_checkouts: number
  paid_orders: number
  conversion_rate: number
  revenue_gbp: number
}

type Dashboard = {
  range: string
  generated_at: string
  tracking_ready: boolean
  tracking_started_at: string | null
  previous_period: { start: string; end: string } | null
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
    reached_checkout: { sessions: number; events: number; visitors: number; pct_of_visitors: number; pct_of_add_to_cart: number }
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

const RANGES = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "all", label: "All time" },
]

const gbp = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n || 0)
const num = (n: number) => new Intl.NumberFormat("en-GB").format(n || 0)
const pct = (n: number) => `${(n || 0).toFixed(1)}%`
const dayLabel = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
}
const fullDay = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
}
const whenUK = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" })

type SortKey = keyof Pick<DailyPoint, "date" | "page_hits" | "unique_visitors" | "add_to_carts" | "reached_checkouts" | "paid_orders" | "conversion_rate" | "revenue_gbp">

function Delta({ value, pct: change, hasPrevious }: { value: number; pct: number | null; hasPrevious: boolean }) {
  if (!hasPrevious) return <Text size="xsmall" className="text-ui-fg-muted">All recorded history</Text>
  if (change == null) return <Badge size="2xsmall" color="green">{value ? "New" : "–"}</Badge>
  const flat = Math.abs(change) < 0.05
  const up = change > 0
  return (
    <div className="flex items-center gap-x-2">
      <Badge size="2xsmall" color={flat ? "grey" : up ? "green" : "red"}>{flat ? "•" : up ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%</Badge>
      <Text size="xsmall" className="text-ui-fg-muted">vs previous</Text>
    </div>
  )
}

function Stat({ label, value, hint, change, amount, hasPrevious }: { label: string; value: string; hint?: string; change?: number | null; amount?: number; hasPrevious: boolean }) {
  return (
    <Container className="flex flex-col gap-y-1 p-4">
      <Text size="small" className="text-ui-fg-subtle">{label}</Text>
      <Heading level="h1" className="!text-2xl">{value}</Heading>
      {change !== undefined ? <Delta value={amount || 0} pct={change} hasPrevious={hasPrevious} /> : <Text size="xsmall" className="text-ui-fg-muted">{hint || "\u00a0"}</Text>}
    </Container>
  )
}

function TrafficChart({ rows }: { rows: DailyPoint[] }) {
  const W = 1000
  const H = 250
  const L = 46
  const R = 36
  const T = 16
  const B = 32
  const visitors = rows.map((row) => row.unique_visitors)
  const hits = rows.map((row) => row.page_hits)
  const orders = rows.map((row) => row.paid_orders)
  const maxLeft = Math.max(...visitors, ...hits, 1)
  const maxRight = Math.max(...orders, 1)
  const innerW = W - L - R
  const innerH = H - T - B
  const x = (index: number) => L + (rows.length <= 1 ? innerW / 2 : (innerW * index) / (rows.length - 1))
  const yLeft = (value: number) => T + innerH * (1 - value / maxLeft)
  const yRight = (value: number) => T + innerH * (1 - value / maxRight)
  const path = (values: number[], y: (value: number) => number) => values.map((value, index) => `${index ? "L" : "M"}${x(index)},${y(value)}`).join(" ")
  const step = Math.max(1, Math.ceil(rows.length / 8))
  const ticks = [0, 0.5, 1]
  const dots = rows.length <= 45
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-64 w-full" role="img">
      <title>{`Daily unique visitors, page hits and paid orders${rows.length ? `, ${fullDay(rows[0].date)} to ${fullDay(rows[rows.length - 1].date)}` : ""}`}</title>
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={L} x2={W - R} y1={yLeft(maxLeft * tick)} y2={yLeft(maxLeft * tick)} className="text-ui-border-base" stroke="currentColor" strokeWidth={1} />
          <text x={L - 6} y={yLeft(maxLeft * tick) + 4} textAnchor="end" fontSize={11} fill="currentColor" className="text-ui-fg-muted">{Math.round(maxLeft * tick)}</text>
          <text x={W - R + 6} y={yRight(maxRight * tick) + 4} textAnchor="start" fontSize={11} fill="#0f766e">{Math.round(maxRight * tick)}</text>
        </g>
      ))}
      <path d={path(hits, yLeft)} fill="none" stroke="#c4a574" strokeWidth={2.5} />
      <path d={path(visitors, yLeft)} fill="none" stroke="#1e3a5f" strokeWidth={2.5} />
      <path d={path(orders, yRight)} fill="none" stroke="#0f766e" strokeWidth={2.5} />
      {dots ? rows.map((row, index) => (
        <g key={row.date}>
          <circle cx={x(index)} cy={yLeft(row.page_hits)} r={3} fill="#c4a574"><title>{`${fullDay(row.date)}: ${row.page_hits} page hits`}</title></circle>
          <circle cx={x(index)} cy={yLeft(row.unique_visitors)} r={3} fill="#1e3a5f"><title>{`${fullDay(row.date)}: ${row.unique_visitors} visitors`}</title></circle>
          <circle cx={x(index)} cy={yRight(row.paid_orders)} r={3.5} fill="#0f766e"><title>{`${fullDay(row.date)}: ${row.paid_orders} orders, ${gbp(row.revenue_gbp)}`}</title></circle>
        </g>
      )) : null}
      {rows.map((row, index) => index % step === 0 ? (
        <text key={row.date} x={x(index)} y={H - 8} textAnchor="middle" fontSize={11} fill="currentColor" className="text-ui-fg-muted">{dayLabel(row.date)}</text>
      ) : null)}
    </svg>
  )
}

function RankList({ rows, empty }: { rows: Array<{ label: string; value: number; detail: string }>; empty: string }) {
  if (!rows.length) return <Text size="small" className="text-ui-fg-muted">{empty}</Text>
  const max = Math.max(...rows.map((row) => row.value), 1)
  return (
    <div className="flex flex-col gap-y-2">
      {rows.map((row) => (
        <div key={row.label} className="flex flex-col gap-y-1">
          <div className="flex items-baseline justify-between gap-x-3">
            <Text size="small" weight="plus" className="truncate">{row.label}</Text>
            <Text size="small" className="text-ui-fg-subtle whitespace-nowrap">{row.detail}</Text>
          </div>
          <div className="bg-ui-bg-subtle h-2 w-full overflow-hidden rounded-full">
            <div className="h-2 rounded-full" style={{ width: `${Math.max(4, (row.value / max) * 100)}%`, background: "#1e3a5f" }} />
          </div>
        </div>
      ))}
    </div>
  )
}

const COLUMNS: Array<{ key: SortKey; label: string; align?: "right" }> = [
  { key: "date", label: "Date" },
  { key: "page_hits", label: "Page hits", align: "right" },
  { key: "unique_visitors", label: "Unique visitors", align: "right" },
  { key: "add_to_carts", label: "Add to carts", align: "right" },
  { key: "reached_checkouts", label: "Reached checkouts", align: "right" },
  { key: "paid_orders", label: "Orders", align: "right" },
  { key: "conversion_rate", label: "Conversion", align: "right" },
  { key: "revenue_gbp", label: "Revenue", align: "right" },
]

export function TrafficPanel() {
  const [range, setRange] = useState("30d")
  const [tick, setTick] = useState(0)
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "date", dir: "desc" })

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError("")
    fetch(`/admin/analytics/dashboard?range=${range}`, { credentials: "include", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          let message = ""
          try { message = (await response.json())?.message || "" } catch { /* ignore */ }
          throw new Error(response.status === 403 ? "You don't have access to the dashboard." : message || `Could not load traffic (${response.status})`)
        }
        return response.json()
      })
      .then((payload) => { if (!controller.signal.aborted) setData(payload) })
      .catch((reason: Error) => {
        if (reason.name === "AbortError") return
        setError(reason.message || "Could not load traffic")
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [range, tick])

  const rows = useMemo(() => {
    const copy = [...(data?.daily || [])]
    copy.sort((a, b) => {
      const left = a[sort.key]
      const right = b[sort.key]
      const compared = typeof left === "string" ? left.localeCompare(String(right)) : Number(left) - Number(right)
      return sort.dir === "asc" ? compared : -compared
    })
    return copy
  }, [data, sort])

  const toggle = (key: SortKey) => setSort((current) => current.key === key ? { key, dir: current.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "date" ? "desc" : "desc" })
  const hasPrevious = Boolean(data?.previous_period)
  const funnel = data?.funnel
  const revenue = data?.revenue
  const traffic = data?.traffic
  const maxStep = Math.max(funnel?.unique_visitors || 0, funnel?.paid_orders || 0, 1)
  const steps = funnel ? [
    { label: "Unique visitors", value: funnel.unique_visitors, detail: `${num(traffic?.sessions || 0)} sessions` },
    { label: "Add to cart", value: funnel.add_to_cart.visitors, detail: `${num(funnel.add_to_cart.sessions)} sessions · ${num(funnel.add_to_cart.events)} events · ${pct(funnel.add_to_cart.pct_of_visitors)} of visitors` },
    { label: "Reached checkout", value: funnel.reached_checkout.visitors, detail: `${num(funnel.reached_checkout.sessions)} sessions · ${num(funnel.reached_checkout.events)} events · ${pct(funnel.reached_checkout.pct_of_visitors)} of visitors · ${pct(funnel.reached_checkout.pct_of_add_to_cart)} of add-to-cart sessions` },
    { label: "Paid order", value: funnel.paid_orders, detail: `${pct(funnel.overall_conversion_rate)} of visitors · ${pct(funnel.checkout_completion_rate)} of checkout sessions` },
  ] : []

  const note = !data ? "" : !data.tracking_ready
    ? "Traffic storage is not ready yet. Run the analytics migration, then refresh. Paid orders, revenue and customer lifetime value still use live orders."
    : data.tracking_started_at
      ? `Traffic tracking began ${whenUK(data.tracking_started_at)} (UK time). Page hits, visitors and the funnel start then. Paid orders, revenue and customer lifetime value cover the whole selected period, including dates before tracking.`
      : "No storefront visits have been recorded yet. Paid orders, revenue and customer lifetime value still cover the whole selected period."

  return (
    <div className={`flex flex-col gap-y-4 ${loading ? "opacity-70" : ""}`}>
      <Container className="flex flex-col gap-y-3 px-6 py-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Heading level="h2">Traffic, funnel and lifetime value</Heading>
            <Text size="small" className="text-ui-fg-subtle">Oxford Research Peptides · first-party storefront tracking · UK time</Text>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {RANGES.map((item) => (
              <Button key={item.value} size="small" variant={range === item.value ? "primary" : "secondary"} onClick={() => setRange(item.value)}>{item.label}</Button>
            ))}
            <Button size="small" variant="secondary" disabled={loading} onClick={() => setTick((value) => value + 1)}>Refresh</Button>
          </div>
        </div>
        {note ? <Text size="xsmall" className="text-ui-fg-muted">{note}</Text> : null}
      </Container>

      {error ? <Container className="p-6"><Text className="text-ui-fg-error">{error}</Text></Container> : null}
      {!data && !error ? <Container className="p-6"><Text className="text-ui-fg-muted">Loading traffic and funnel…</Text></Container> : null}

      {data && traffic && funnel && revenue ? (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
            <Stat label="Unique visitors" value={num(traffic.unique_visitors)} change={traffic.unique_visitors_change_pct} amount={traffic.unique_visitors} hasPrevious={hasPrevious} />
            <Stat label="Page hits" value={num(traffic.page_hits)} change={traffic.page_hits_change_pct} amount={traffic.page_hits} hasPrevious={hasPrevious} />
            <Stat label="Conversion rate" value={pct(funnel.overall_conversion_rate)} hint={`Checkout completion ${pct(funnel.checkout_completion_rate)}`} hasPrevious={hasPrevious} />
            <Stat label="Add to carts" value={num(funnel.add_to_cart.events)} hint={`${num(funnel.add_to_cart.sessions)} sessions · ${pct(funnel.add_to_cart.pct_of_visitors)} of visitors`} hasPrevious={hasPrevious} />
            <Stat label="Reached checkouts" value={num(funnel.reached_checkout.sessions)} hint={`${num(funnel.reached_checkout.events)} events · ${pct(funnel.reached_checkout.pct_of_visitors)} of visitors`} hasPrevious={hasPrevious} />
            <Stat label="Paid orders" value={num(revenue.paid_orders)} hint={`${num(revenue.customers)} customers`} hasPrevious={hasPrevious} />
            <Stat label="Revenue" value={gbp(revenue.paid_revenue_gbp)} hint="Paid orders. Test orders are excluded." hasPrevious={hasPrevious} />
            <Stat label="AOV" value={gbp(revenue.aov_gbp)} hint="Average paid order" hasPrevious={hasPrevious} />
            <Stat label="Repeat rate" value={pct(revenue.repeat_customer_rate_pct)} hint={`${num(revenue.repeat_customers)} repeat · ${num(revenue.one_time_customers)} one-time`} hasPrevious={hasPrevious} />
            <Stat label="Customer LTV" value={gbp(revenue.ltv_gbp)} hint={`Repeat ${gbp(revenue.ltv_repeat_gbp)} · One-time ${gbp(revenue.ltv_one_time_gbp)}`} hasPrevious={hasPrevious} />
          </div>

          <Container className="flex flex-col gap-y-4 p-4">
            <div>
              <Heading level="h2">Conversion funnel</Heading>
              <Text size="xsmall" className="text-ui-fg-muted">Visitors to add to cart to checkout to paid order. A refresh in the same session does not add another checkout.</Text>
            </div>
            <div className="flex flex-col gap-y-3">
              {steps.map((step, index) => {
                const previous = index === 0 ? null : steps[index - 1]
                const dropped = previous ? Math.max(0, previous.value - step.value) : 0
                const dropPct = previous && previous.value ? (dropped / previous.value) * 100 : 0
                return (
                  <div key={step.label} className="flex flex-col gap-y-1">
                    <div className="flex items-baseline justify-between gap-x-3">
                      <Text size="small" weight="plus">{index + 1}. {step.label}</Text>
                      <Text size="small" className="text-ui-fg-subtle whitespace-nowrap">{num(step.value)}</Text>
                    </div>
                    <div className="bg-ui-bg-subtle h-3 w-full overflow-hidden rounded-full">
                      <div className="h-3 rounded-full" style={{ width: `${Math.max(step.value ? 6 : 0, (step.value / maxStep) * 100)}%`, background: ["#1e3a5f", "#3b82f6", "#c4a574", "#0f766e"][index] }} />
                    </div>
                    <Text size="xsmall" className="text-ui-fg-muted">{step.detail}{previous ? ` · ${num(dropped)} dropped from the previous step (${dropPct.toFixed(1)}%)` : ""}</Text>
                  </div>
                )
              })}
            </div>
          </Container>

          <Container className="flex flex-col gap-y-3 p-4">
            <div>
              <Heading level="h2">Daily traffic and orders</Heading>
              <Text size="xsmall" className="text-ui-fg-muted">Navy: unique visitors · Gold: page hits · Green: paid orders (right axis). Each point is a UK day.</Text>
            </div>
            <TrafficChart rows={data.daily} />
          </Container>

          <Container className="flex flex-col gap-y-3 p-4">
            <Heading level="h2">Daily breakdown</Heading>
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead className="bg-ui-bg-base sticky top-0 z-10">
                  <tr>
                    {COLUMNS.map((column) => (
                      <th key={column.key} scope="col" aria-sort={sort.key === column.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={column.align === "right" ? "p-2 text-right" : "p-2 text-left"}>
                        <button type="button" className="text-ui-fg-subtle txt-compact-xsmall-plus" onClick={() => toggle(column.key)}>
                          {column.label}{sort.key === column.key ? (sort.dir === "asc" ? " ▲" : " ▼") : ""}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.date} className="border-ui-border-base border-t">
                      <td className="p-2"><Text size="small">{fullDay(row.date)}</Text></td>
                      <td className="p-2 text-right"><Text size="small">{num(row.page_hits)}</Text></td>
                      <td className="p-2 text-right"><Text size="small">{num(row.unique_visitors)}</Text></td>
                      <td className="p-2 text-right"><Text size="small">{num(row.add_to_carts)}</Text></td>
                      <td className="p-2 text-right"><Text size="small">{num(row.reached_checkouts)}</Text></td>
                      <td className="p-2 text-right"><Text size="small">{num(row.paid_orders)}</Text></td>
                      <td className="p-2 text-right"><Text size="small">{pct(row.conversion_rate)}</Text></td>
                      <td className="p-2 text-right"><Text size="small">{gbp(row.revenue_gbp)}</Text></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Container>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Container className="flex flex-col gap-y-3 p-4">
              <Heading level="h2">Top pages</Heading>
              <RankList
                empty="No page views in this period yet."
                rows={data.top_pages.map((page) => ({ label: page.path, value: page.page_hits, detail: `${num(page.page_hits)} hits · ${num(page.unique_visitors)} visitors` }))}
              />
            </Container>
            <Container className="flex flex-col gap-y-3 p-4">
              <Heading level="h2">Top sources</Heading>
              <RankList
                empty="No referrers or campaign sources in this period yet."
                rows={data.top_sources.map((source) => ({ label: source.source, value: source.page_hits, detail: `${num(source.page_hits)} hits · ${num(source.unique_visitors)} visitors` }))}
              />
            </Container>
          </div>
          <Text size="xsmall" className="text-ui-fg-muted px-1">Sessions in this period: {num(traffic.sessions)}{hasPrevious && traffic.sessions_change_pct != null ? ` (${traffic.sessions_change_pct > 0 ? "▲" : traffic.sessions_change_pct < 0 ? "▼" : "•"} ${Math.abs(traffic.sessions_change_pct).toFixed(1)}% vs previous)` : ""}. Updated {new Date(data.generated_at).toLocaleTimeString("en-GB", { timeZone: "Europe/London" })} (UK time).</Text>
        </>
      ) : null}
    </div>
  )
}
