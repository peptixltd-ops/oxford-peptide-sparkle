import { Text } from "@medusajs/ui"
import { useMemo, useState } from "react"
import { UK_MAP_VIEWBOX, UK_POSTCODE_AREAS } from "./uk-postcode-areas"

export type UkArea = { code: string; name: string; orders: number; revenue: number }
export type UkHeatmapData = {
  areas: UkArea[]
  mapped_orders: number
  mapped_revenue: number
  unmapped_orders: number
  unmapped_revenue: number
  outside_uk: Array<{ country: string; name: string; orders: number; revenue: number }>
  outside_uk_orders: number
  total_orders: number
}

const gbp = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n || 0)
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`

// Light -> dark blue. Level 0 = no orders.
const SCALE = ["#eef2f7", "#dbeafe", "#bfdbfe", "#93c5fd", "#60a5fa", "#3b82f6", "#1d4ed8"]
const level = (orders: number, max: number) => (orders <= 0 || max <= 0 ? 0 : Math.max(1, Math.min(SCALE.length - 1, Math.ceil((orders / max) * (SCALE.length - 1)))))

export function UkHeatmap({ data }: { data: UkHeatmapData }) {
  const [hover, setHover] = useState<{ code: string; x: number; y: number; w: number } | null>(null)
  const [pinned, setPinned] = useState<string | null>(null)
  const byCode = useMemo(() => new Map(data.areas.map((a) => [a.code, a])), [data])
  const max = data.areas.reduce((m, a) => Math.max(m, a.orders), 0)
  const [vw, vh] = UK_MAP_VIEWBOX.split(" ").slice(2).map(Number)
  const shown = hover?.code || pinned
  const shownArea = shown ? byCode.get(shown) : undefined
  const shownShape = shown ? UK_POSTCODE_AREAS[shown] : undefined

  const onMove = (code: string) => (e: React.MouseEvent<SVGPathElement>) => {
    const box = (e.currentTarget.ownerSVGElement?.parentElement as HTMLElement | null)?.getBoundingClientRect()
    if (!box) return
    setHover({ code, x: e.clientX - box.left, y: e.clientY - box.top, w: box.width })
  }

  // Legend: for each colour, the range of order counts that get that colour.
  const bands: Array<{ level: number; label: string }> = []
  for (let lv = 1; lv <= SCALE.length - 1 && max > 0; lv++) {
    const vals: number[] = []
    for (let v = 1; v <= max; v++) if (level(v, max) === lv) vals.push(v)
    if (!vals.length) continue
    const lo = vals[0], hi = vals[vals.length - 1]
    bands.push({ level: lv, label: lo === hi ? String(lo) : `${lo}–${hi}` })
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex flex-col gap-y-2">
        <div className="relative mx-auto w-full max-w-[520px]" onMouseLeave={() => setHover(null)}>
          <svg viewBox={UK_MAP_VIEWBOX} className="h-auto w-full" role="img" aria-label="Map of UK postcode areas shaded by number of orders" style={{ maxHeight: 680 }}>
            {Object.entries(UK_POSTCODE_AREAS).map(([code, shape]) => {
              const a = byCode.get(code)
              const lv = level(a?.orders || 0, max)
              const active = shown === code
              return (
                <path
                  key={code}
                  d={shape.d}
                  fill={SCALE[lv]}
                  stroke={active ? "#111827" : "#ffffff"}
                  strokeWidth={active ? 2.2 : 0.8}
                  vectorEffect="non-scaling-stroke"
                  style={{ cursor: "pointer", transition: "fill 120ms" }}
                  onMouseMove={onMove(code)}
                  onMouseEnter={onMove(code)}
                  onClick={() => setPinned(pinned === code ? null : code)}
                />
              )
            })}
            {/* Area codes for the busiest areas, so the map reads without hovering */}
            {data.areas.slice(0, 5).map((a) => {
              const s = UK_POSTCODE_AREAS[a.code]
              if (!s) return null
              return (
                <text key={a.code} x={s.cx} y={s.cy} textAnchor="middle" dominantBaseline="middle" fontSize={Math.max(vw, vh) / 70} fontWeight={700} fill={level(a.orders, max) >= 5 ? "#ffffff" : "#1e3a8a"} style={{ pointerEvents: "none" }}>
                  {a.code}
                </text>
              )
            })}
          </svg>
          {shown && shownShape && hover ? (
            <div
              className="bg-ui-bg-base shadow-elevation-flyout pointer-events-none absolute z-10 rounded-md px-3 py-2"
              style={{ left: Math.max(0, Math.min(hover.x + 14, (hover.w || 520) - 170)), top: Math.max(hover.y - 70, 0), minWidth: 150 }}
            >
              <Text size="small" weight="plus">{shown} · {shownShape.name}</Text>
              <Text size="small" className="text-ui-fg-subtle">{plural(shownArea?.orders || 0, "order")}</Text>
              <Text size="small" className="text-ui-fg-subtle">{gbp(shownArea?.revenue || 0)} revenue</Text>
            </div>
          ) : null}
        </div>
        {pinned && shownShape && !hover ? (
          <div className="bg-ui-bg-subtle mx-auto rounded-md px-3 py-2 text-center">
            <Text size="small"><span className="font-medium">{pinned} · {shownShape.name}</span> · {plural(shownArea?.orders || 0, "order")} · {gbp(shownArea?.revenue || 0)}</Text>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <div className="flex items-center gap-x-1"><span className="inline-block h-3 w-4 rounded-sm border border-white" style={{ background: SCALE[0] }} /><Text size="xsmall" className="text-ui-fg-muted">0</Text></div>
          {bands.map((b) => (
            <div key={b.level} className="flex items-center gap-x-1"><span className="inline-block h-3 w-4 rounded-sm" style={{ background: SCALE[b.level] }} /><Text size="xsmall" className="text-ui-fg-muted">{b.label}</Text></div>
          ))}
          <Text size="xsmall" className="text-ui-fg-muted">orders</Text>
        </div>
      </div>

      <div className="flex flex-col gap-y-3">
        <Text size="small" weight="plus">Top areas</Text>
        {data.areas.length ? (
          <div className="flex flex-col gap-y-2">
            {data.areas.slice(0, 10).map((a, i) => (
              <div key={a.code} className="flex flex-col gap-y-1" onMouseEnter={() => setPinned(a.code)} onMouseLeave={() => setPinned(null)}>
                <div className="flex items-baseline justify-between gap-x-3">
                  <Text size="small" weight="plus" className="truncate">{i + 1}. {a.name} ({a.code})</Text>
                  <Text size="small" className="text-ui-fg-subtle whitespace-nowrap">{plural(a.orders, "order")} · {gbp(a.revenue)}</Text>
                </div>
                <div className="bg-ui-bg-subtle h-2 w-full overflow-hidden rounded-full">
                  <div className="h-2 rounded-full" style={{ width: `${Math.max(2, (a.orders / Math.max(max, 1)) * 100)}%`, background: SCALE[Math.max(level(a.orders, max), 3)] }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Text size="small" className="text-ui-fg-muted">No UK orders in this period</Text>
        )}
        <div className="border-ui-border-base mt-1 flex flex-col gap-y-1 border-t pt-2">
          <Text size="xsmall" className="text-ui-fg-muted">{plural(data.mapped_orders, "UK order")} placed on the map across {plural(data.areas.length, "postcode area")} · {gbp(data.mapped_revenue)}</Text>
          {data.unmapped_orders ? <Text size="xsmall" className="text-ui-fg-muted">{plural(data.unmapped_orders, "UK order")} could not be placed (postcode missing or not recognised)</Text> : null}
          {data.outside_uk.length ? (
            <Text size="xsmall" className="text-ui-fg-muted">Outside the UK (not on the map): {data.outside_uk.map((o) => `${o.name} ${plural(o.orders, "order")} · ${gbp(o.revenue)}`).join("; ")}</Text>
          ) : null}
        </div>
      </div>
    </div>
  )
}
