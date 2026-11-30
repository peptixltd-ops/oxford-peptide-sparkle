import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { computeStats } from "../lib/admin-stats"
/** Read-only: prints a stats summary (no PII). */
export default async function statsCheck({ container }: any) {
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  for (const r of (process.env.RANGES || "30d").split(",")) {
    const s: any = await computeStats(pg, r as any)
    console.log("STATS", r, JSON.stringify({ cur: s.current, prev: s.previous, gran: s.granularity, buckets: s.series.length, fulfilment: s.fulfilment, awaiting: s.awaiting_dispatch, pay: s.payment_methods, ship: s.shipping_methods, disc: s.discounts, prods: s.top_products_by_revenue.slice(0, 3), countries: s.countries.slice(0, 3), cities: s.cities.slice(0, 3) }))
  }
}
