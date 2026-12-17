import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Calendar, ChartBar } from "@medusajs/icons"
import { Badge, Button, Container, Heading, Select, Text } from "@medusajs/ui"
import { useEffect, useMemo, useRef, useState } from "react"
import { TrafficPanel } from "./traffic-panel"
import { UkHeatmap, type UkHeatmapData } from "./uk-map"

type Summary = {
  revenue: number; orders: number; aov: number; items: number; customers: number; new_customers: number; returning_customers: number
  refunds: number; refund_orders: number; net_revenue: number; shipping_collected: number; discounts: number
}
type Point = { key: string; revenue: number; orders: number; prev_revenue: number | null; prev_orders: number | null }
type Group = { label: string; orders: number; revenue: number }
type Stats = {
  range: string; generated_at: string; granularity: "hour" | "day" | "month"
  period: { start: string; end: string }; previous_period: { start: string; end: string } | null
  current: Summary; previous: Summary | null; series: Point[]
  top_products_by_revenue: Array<{ name: string; units: number; revenue: number }>
  top_products_by_units: Array<{ name: string; units: number; revenue: number }>
  fulfilment: { not_fulfilled: number; shipped: number; delivered: number }
  awaiting_dispatch: { orders: number; oldest: string | null }
  payment_methods: Group[]; shipping_methods: Group[]; countries: Group[]; cities: Group[]
  uk_heatmap?: UkHeatmapData
  discounts: { orders_with_discount: number; share: number; total: number; codes: Array<{ code: string; orders: number; amount: number }> }
}

const RANGES: Array<{ value: string; label: string }> = [
  { value: "today", label: "Today" }, { value: "yesterday", label: "Yesterday" }, { value: "7d", label: "Last 7 days" }, { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" }, { value: "ytd", label: "This year" }, { value: "all", label: "All time" }, { value: "custom", label: "Custom range…" },
]
const MIN_DATE = "2020-01-01"
const todayUK = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" })
/** 2026-12-01 -> 01/12/2026 */
const isoToUk = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "")
/** 01/12/2026 (also 1/12/26-style typing is NOT guessed: needs dd/mm/yyyy) -> 2026-12-01, or "" if not a real date */
const ukToIso = (uk: string) => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(uk.trim())
  if (!m) return ""
  const iso = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`
  const d = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : ""
}
/** Adds the slashes as the user types digits: 01122026 -> 01/12/2026 */
const maskUk = (v: string) => {
  const d = v.replace(/[^\d]/g, "").slice(0, 8)
  return d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

function DateField({ label, value, onChange, onEnter, min, max, invalid }: { label: string; value: string; onChange: (v: string) => void; onEnter: () => void; min: string; max: string; invalid: boolean }) {
  const pick = ukToIso(value)
  const pickRef = useRef<HTMLInputElement>(null)
  return (
    <label className="flex flex-col gap-y-1">
      <Text size="xsmall" className="text-ui-fg-subtle">{label}</Text>
      <div className={`bg-ui-bg-field shadow-borders-base relative flex h-8 w-[150px] items-center rounded-md px-2 ${invalid ? "!shadow-borders-error" : ""}`}>
        <input
          type="text" inputMode="numeric" placeholder="dd/mm/yyyy" maxLength={10} aria-label={`${label} date (dd/mm/yyyy)`}
          value={value} onChange={(e) => onChange(maskUk(e.target.value))} onKeyDown={(e) => { if (e.key === "Enter") onEnter() }}
          className="txt-compact-small text-ui-fg-base placeholder:text-ui-fg-muted w-full bg-transparent outline-none"
        />
        {/* Calendar: opens the browser's own date picker; the text box beside it always reads dd/mm/yyyy. */}
        <button type="button" aria-label={`Pick ${label.toLowerCase()} date from a calendar`} className="text-ui-fg-muted hover:text-ui-fg-base ml-1 shrink-0" onClick={() => { try { (pickRef.current as any)?.showPicker?.() } catch { /* ignore */ } }}>
          <Calendar />
        </button>
        <input ref={pickRef} type="date" tabIndex={-1} aria-hidden="true" min={min} max={max} value={pick} onChange={(e) => { if (e.target.value) onChange(isoToUk(e.target.value)) }} style={{ position: "absolute", opacity: 0, pointerEvents: "none", width: 1, height: 1 }} />
      </div>
    </label>
  )
}
const gbp = (n: number, dp = 2) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: dp, maximumFractionDigits: dp }).format(n || 0)
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`
const num = (n: number) => new Intl.NumberFormat("en-GB").format(Math.round(n * 100) / 100)
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" })
const COUNTRY = new Intl.DisplayNames(["en"], { type: "region" })
const countryName = (c: string) => { try { return COUNTRY.of(c) || c } catch { return c } }

function Change({ cur, prev, invert }: { cur: number; prev: number | null | undefined; invert?: boolean }) {
  if (prev == null) return <Text size="xsmall" className="text-ui-fg-muted">&nbsp;</Text>
  if (!prev) return <Text size="xsmall" className="text-ui-fg-muted">{cur ? "No sales in previous period" : "–"}</Text>
  const pct = ((cur - prev) / prev) * 100
  const good = invert ? pct < 0 : pct > 0
  return (
    <div className="flex items-center gap-x-2">
      <Badge size="2xsmall" color={Math.abs(pct) < 0.05 ? "grey" : good ? "green" : "red"}>{pct > 0 ? "▲" : pct < 0 ? "▼" : "•"} {Math.abs(pct).toFixed(1)}%</Badge>
      <Text size="xsmall" className="text-ui-fg-muted">vs previous</Text>
    </div>
  )
}

function Kpi({ label, value, cur, prev, invert, sub }: { label: string; value: string; cur?: number; prev?: number | null; invert?: boolean; sub?: string }) {
  return (
    <Container className="flex flex-col gap-y-1 p-4">
      <Text size="small" className="text-ui-fg-subtle">{label}</Text>
      <Heading level="h1" className="!text-2xl">{value}</Heading>
      {cur !== undefined ? <Change cur={cur} prev={prev} invert={invert} /> : <Text size="xsmall" className="text-ui-fg-muted">{sub || "\u00a0"}</Text>}
    </Container>
  )
}

function Panel({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Container className="flex flex-col gap-y-3 p-4">
      <div><Heading level="h2">{title}</Heading>{hint ? <Text size="xsmall" className="text-ui-fg-muted">{hint}</Text> : null}</div>
      {children}
    </Container>
  )
}

function BarList({ rows, value, sub, empty = "No data in this period" }: { rows: Array<{ label: string }>; value: (i: number) => number; sub: (i: number) => string; empty?: string }) {
  if (!rows.length) return <Text size="small" className="text-ui-fg-muted">{empty}</Text>
  const max = Math.max(...rows.map((_, i) => value(i)), 1)
  return (
    <div className="flex flex-col gap-y-2">
      {rows.map((r, i) => (
        <div key={r.label + i} className="flex flex-col gap-y-1">
          <div className="flex items-baseline justify-between gap-x-3">
            <Text size="small" weight="plus" className="truncate">{r.label}</Text>
            <Text size="small" className="text-ui-fg-subtle whitespace-nowrap">{sub(i)}</Text>
          </div>
          <div className="bg-ui-bg-subtle h-2 w-full overflow-hidden rounded-full">
            <div className="bg-ui-tag-blue-icon h-2 rounded-full" style={{ width: `${Math.max(2, (value(i) / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function Chart({ points, gran, field, prevField, money, color }: { points: Point[]; gran: Stats["granularity"]; field: "revenue" | "orders"; prevField: "prev_revenue" | "prev_orders"; money: boolean; color: string }) {
  const W = 1000, H = 220, L = 52, B = 28, T = 10
  const vals = points.map((p) => p[field])
  const prevs = points.map((p) => p[prevField])
  const hasPrev = prevs.some((v) => v != null)
  const max = Math.max(...vals, ...(hasPrev ? prevs.map((v) => v ?? 0) : [0]), money ? 10 : 1) * 1.1
  const bw = (W - L) / Math.max(points.length, 1)
  const y = (v: number) => T + (H - T - B) * (1 - v / max)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => max * f)
  const label = (k: string) => gran === "hour" ? `${k.slice(11)}:00` : gran === "month" ? new Date(`${k}-01T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" }) : new Date(`${k}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
  const step = Math.ceil(points.length / 12)
  const line = hasPrev ? points.map((p, i) => `${L + bw * i + bw / 2},${y(p[prevField] ?? 0)}`).join(" ") : ""
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-56 w-full" role="img">
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={L} x2={W} y1={y(t)} y2={y(t)} stroke="currentColor" className="text-ui-border-base" strokeWidth={1} />
          <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="currentColor" className="text-ui-fg-muted">{money ? `£${t >= 100 ? Math.round(t) : t.toFixed(0)}` : Math.round(t * 10) / 10}</text>
        </g>
      ))}
      {points.map((p, i) => {
        const h = (H - T - B) * (p[field] / max)
        return (
          <g key={p.key}>
            <rect x={L + bw * i + bw * 0.15} y={H - B - h} width={bw * 0.7} height={Math.max(h, p[field] ? 1 : 0)} rx={2} fill={color}>
              <title>{`${label(p.key)}: ${money ? gbp(p[field]) : p[field] + " orders"}${p[prevField] != null ? ` (previous: ${money ? gbp(p[prevField] as number) : p[prevField]})` : ""}`}</title>
            </rect>
            {i % step === 0 ? <text x={L + bw * i + bw / 2} y={H - 8} textAnchor="middle" fontSize={11} fill="currentColor" className="text-ui-fg-muted">{label(p.key)}</text> : null}
          </g>
        )
      })}
      {hasPrev ? <polyline points={line} fill="none" stroke="#9ca3af" strokeWidth={2} strokeDasharray="5 4" /> : null}
    </svg>
  )
}

const DashboardPage = () => {
  const [range, setRange] = useState("30d")
  const [fromTxt, setFromTxt] = useState("")
  const [toTxt, setToTxt] = useState("")
  const [applied, setApplied] = useState<{ from: string; to: string } | null>(null)
  const [formError, setFormError] = useState("")
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let off = false
    if (range === "custom" && !applied) return
    setLoading(true); setError("")
    const qs = range === "custom" && applied ? `range=custom&from=${applied.from}&to=${applied.to}` : `range=${range}`
    fetch(`/admin/stats?${qs}`, { credentials: "include" })
      .then(async (r) => {
        if (!r.ok) {
          let msg = ""
          try { msg = (await r.json())?.message || "" } catch { /* ignore */ }
          throw new Error(r.status === 403 ? "You don't have access to the dashboard." : r.status === 400 && msg ? msg : `Could not load statistics (${r.status})`)
        }
        return r.json()
      })
      .then((d) => { if (!off) setStats(d) })
      .catch((e: Error) => { if (!off) setError(e.message) })
      .finally(() => { if (!off) setLoading(false) })
    return () => { off = true }
  }, [range, applied])

  const chooseRange = (v: string) => {
    setRange(v); setFormError("")
    if (v === "custom" && !applied) {
      // Start from the dates already on screen, so nothing jumps; the user then edits them.
      const t = todayUK()
      const f = stats ? new Date(stats.period.start).toLocaleDateString("en-CA", { timeZone: "Europe/London" }) : t
      const e = stats ? new Date(stats.period.end).toLocaleDateString("en-CA", { timeZone: "Europe/London" }) : t
      const from = f < MIN_DATE ? MIN_DATE : f > t ? t : f
      setFromTxt(isoToUk(from)); setToTxt(isoToUk(e > t ? t : e)); setApplied({ from, to: e > t ? t : e })
    }
  }
  const applyCustom = () => {
    const f = ukToIso(fromTxt), t = ukToIso(toTxt), today = todayUK()
    if (!f || !t) return setFormError("Enter both dates as dd/mm/yyyy, for example 01/12/2026.")
    if (f < MIN_DATE) return setFormError("The start date is too far back.")
    if (f > today) return setFormError("The start date can't be in the future.")
    if (f > t) return setFormError("The start date must be on or before the end date.")
    setFormError("")
    const to = t > today ? today : t
    if (t > today) setToTxt(isoToUk(today))
    setApplied({ from: f, to })
  }
  const dirty = range === "custom" && (!applied || ukToIso(fromTxt) !== applied.from || (ukToIso(toTxt) > todayUK() ? todayUK() : ukToIso(toTxt)) !== applied.to)
  const presetShortcut = (days: number) => {
    const t = todayUK(); const d = new Date(`${t}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - (days - 1))
    const f = d.toISOString().slice(0, 10)
    setFromTxt(isoToUk(f)); setToTxt(isoToUk(t)); setFormError(""); setApplied({ from: f, to: t })
  }

  const c = stats?.current, p = stats?.previous
  const totalFul = useMemo(() => (stats ? stats.fulfilment.not_fulfilled + stats.fulfilment.shipped + stats.fulfilment.delivered : 0), [stats])
  const period = stats ? `${fmtDate(stats.period.start)} – ${fmtDate(stats.period.end)}` : ""
  const prevPeriod = stats?.previous_period ? `${fmtDate(stats.previous_period.start)} – ${fmtDate(stats.previous_period.end)}` : null

  return (
    <div className="flex flex-col gap-y-4">
      <Container className="px-6 py-4">
        <Heading level="h1">Dashboard</Heading>
        <Text size="small" className="text-ui-fg-subtle">Oxford Research Peptides</Text>
      </Container>

      <TrafficPanel />

      <Container className="flex items-center justify-between gap-x-4 px-6 py-4">
        <div>
          <Heading level="h2">Sales</Heading>
          <Text size="small" className="text-ui-fg-subtle">{period}{prevPeriod ? ` · compared with ${prevPeriod}` : ""}</Text>
        </div>
        <div className="w-[190px]">
          <Select value={range} onValueChange={chooseRange}>
            <Select.Trigger><Select.Value placeholder="Date range" /></Select.Trigger>
            <Select.Content className="max-h-[420px]">{RANGES.map((r) => <Select.Item key={r.value} value={r.value}>{r.label}</Select.Item>)}</Select.Content>
          </Select>
        </div>
      </Container>

      {range === "custom" ? (
        <Container className="flex flex-wrap items-end gap-x-4 gap-y-3 px-6 py-4">
          <DateField label="From" value={fromTxt} onChange={(v) => { setFromTxt(v); setFormError("") }} onEnter={applyCustom} min={MIN_DATE} max={todayUK()} invalid={!!formError && !ukToIso(fromTxt)} />
          <DateField label="To" value={toTxt} onChange={(v) => { setToTxt(v); setFormError("") }} onEnter={applyCustom} min={MIN_DATE} max={todayUK()} invalid={!!formError && !ukToIso(toTxt)} />
          <Button size="small" onClick={applyCustom}>Apply</Button>
          <div className="flex items-center gap-x-2">
            <Button size="small" variant="secondary" onClick={() => presetShortcut(14)}>Last 14 days</Button>
            <Button size="small" variant="secondary" onClick={() => presetShortcut(60)}>Last 60 days</Button>
          </div>
          <div className="flex min-w-[220px] flex-1 flex-col">
            {formError ? <Text size="small" className="text-ui-fg-error">{formError}</Text> : <Text size="xsmall" className="text-ui-fg-muted">Both dates are included (whole days, UK time). Type dd/mm/yyyy or use the calendar icon.{dirty ? " Press Apply to update the figures." : ""}</Text>}
          </div>
        </Container>
      ) : null}

      {error ? <Container className="p-6"><Text className="text-ui-fg-error">{error}</Text></Container> : null}
      {!stats && !error ? <Container className="p-6"><Text className="text-ui-fg-muted">Loading statistics…</Text></Container> : null}

      {stats && c ? (
        <div className={`flex flex-col gap-y-4 ${loading ? "opacity-60" : ""}`}>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Kpi label="Revenue" value={gbp(c.revenue)} cur={c.revenue} prev={p?.revenue} />
            <Kpi label="Orders" value={num(c.orders)} cur={c.orders} prev={p?.orders} />
            <Kpi label="Average order value" value={gbp(c.aov)} cur={c.aov} prev={p?.aov} />
            <Kpi label="Items sold" value={num(c.items)} cur={c.items} prev={p?.items} />
            <Kpi label="New customers" value={num(c.new_customers)} cur={c.new_customers} prev={p?.new_customers} />
            <Kpi label="Returning customers" value={num(c.returning_customers)} cur={c.returning_customers} prev={p?.returning_customers} />
            <Kpi label="Refunds" value={gbp(c.refunds)} cur={c.refunds} prev={p?.refunds} invert sub={c.refund_orders ? `${c.refund_orders} order(s) refunded` : "No refunds"} />
            <Kpi label="Awaiting dispatch (now)" value={num(stats.awaiting_dispatch.orders)} sub={stats.awaiting_dispatch.orders && stats.awaiting_dispatch.oldest ? `Oldest from ${fmtDate(stats.awaiting_dispatch.oldest)}` : "All caught up"} />
          </div>

          <Panel title="Revenue over time" hint={`Bars: this period${stats.previous ? " · dashed line: previous period" : ""} · paid orders only, GBP, no VAT`}>
            <Chart points={stats.series} gran={stats.granularity} field="revenue" prevField="prev_revenue" money color="#3b82f6" />
          </Panel>
          <Panel title="Orders over time">
            <Chart points={stats.series} gran={stats.granularity} field="orders" prevField="prev_orders" money={false} color="#10b981" />
          </Panel>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title="Top products by revenue" hint="After discounts, excluding shipping">
              <BarList rows={stats.top_products_by_revenue.map((x) => ({ label: x.name }))} value={(i) => stats.top_products_by_revenue[i].revenue} sub={(i) => `${gbp(stats.top_products_by_revenue[i].revenue)} · ${num(stats.top_products_by_revenue[i].units)} units`} />
            </Panel>
            <Panel title="Top products by units sold">
              <BarList rows={stats.top_products_by_units.map((x) => ({ label: x.name }))} value={(i) => stats.top_products_by_units[i].units} sub={(i) => `${num(stats.top_products_by_units[i].units)} units · ${gbp(stats.top_products_by_units[i].revenue)}`} />
            </Panel>

            <Panel title="Fulfilment status" hint={`Orders placed in this period (${totalFul})`}>
              <div className="flex flex-col gap-y-3">
                <div className="bg-ui-bg-subtle flex h-3 w-full overflow-hidden rounded-full">
                  {totalFul ? (
                    <>
                      <div style={{ width: `${(stats.fulfilment.not_fulfilled / totalFul) * 100}%`, background: "#f59e0b" }} />
                      <div style={{ width: `${(stats.fulfilment.shipped / totalFul) * 100}%`, background: "#3b82f6" }} />
                      <div style={{ width: `${(stats.fulfilment.delivered / totalFul) * 100}%`, background: "#10b981" }} />
                    </>
                  ) : null}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[["Not fulfilled", stats.fulfilment.not_fulfilled, "#f59e0b"], ["Shipped", stats.fulfilment.shipped, "#3b82f6"], ["Delivered", stats.fulfilment.delivered, "#10b981"]].map(([l, v, col]) => (
                    <div key={String(l)} className="flex flex-col"><div className="flex items-center gap-x-2"><span className="h-2 w-2 rounded-full" style={{ background: String(col) }} /><Text size="small" className="text-ui-fg-subtle">{l}</Text></div><Heading level="h2">{num(Number(v))}</Heading></div>
                  ))}
                </div>
                <Text size="xsmall" className="text-ui-fg-muted">{stats.awaiting_dispatch.orders} order(s) overall are paid and waiting to be dispatched.</Text>
              </div>
            </Panel>
            <Panel title="Payment methods">
              <BarList rows={stats.payment_methods} value={(i) => stats.payment_methods[i].revenue} sub={(i) => `${plural(stats.payment_methods[i].orders, "order")} · ${gbp(stats.payment_methods[i].revenue)}`} />
            </Panel>

            <Panel title="Discounts & promotions" hint={`${stats.discounts.orders_with_discount} orders used a discount (${stats.discounts.share}%) · ${gbp(stats.discounts.total)} given`}>
              <BarList rows={stats.discounts.codes.map((d) => ({ label: d.code }))} value={(i) => stats.discounts.codes[i].amount} sub={(i) => `${plural(stats.discounts.codes[i].orders, "order")} · ${gbp(stats.discounts.codes[i].amount)}`} empty="No discount codes used in this period" />
            </Panel>
            <Panel title="Shipping methods" hint={`Shipping collected: ${gbp(c.shipping_collected)}`}>
              <BarList rows={stats.shipping_methods} value={(i) => stats.shipping_methods[i].orders} sub={(i) => `${plural(stats.shipping_methods[i].orders, "order")} · ${gbp(stats.shipping_methods[i].revenue)}`} />
            </Panel>

            {stats.uk_heatmap ? (
              <div className="lg:col-span-2">
                <Panel title="Where UK customers are coming from" hint="Paid orders by postcode area (the letters at the start of the postcode) for the selected dates. Hover over an area, or tap it, to see its orders and revenue.">
                  <UkHeatmap data={stats.uk_heatmap} />
                </Panel>
              </div>
            ) : null}

            <Panel title="Top countries">
              <BarList rows={stats.countries.map((x) => ({ label: countryName(x.label) }))} value={(i) => stats.countries[i].revenue} sub={(i) => `${plural(stats.countries[i].orders, "order")} · ${gbp(stats.countries[i].revenue)}`} />
            </Panel>
            <Panel title="Top cities">
              <BarList rows={stats.cities} value={(i) => stats.cities[i].revenue} sub={(i) => `${plural(stats.cities[i].orders, "order")} · ${gbp(stats.cities[i].revenue)}`} />
            </Panel>
          </div>
          <Text size="xsmall" className="text-ui-fg-muted px-1">Revenue counts paid, non-cancelled orders only; test orders are excluded. Updated {new Date(stats.generated_at).toLocaleTimeString("en-GB", { timeZone: "Europe/London" })} (UK time).</Text>
        </div>
      ) : null}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Dashboard", icon: ChartBar })
export default DashboardPage
