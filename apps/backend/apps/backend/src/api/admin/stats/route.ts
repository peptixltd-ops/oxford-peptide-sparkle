import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { RANGES, computeStats, parseCustomRange, type RangeKey } from "../../../lib/admin-stats"

/** GET /admin/stats?range=today|yesterday|7d|30d|90d|ytd|all  (read-only; blocked for the delivery account by middleware).
 *  GET /admin/stats?range=custom&from=YYYY-MM-DD&to=YYYY-MM-DD  = custom range, UK calendar days, both ends inclusive. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const r = String(req.query.range || "30d") as RangeKey
  const range = RANGES.includes(r) ? r : "30d"
  const pg = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  if (range === "custom") {
    const c = parseCustomRange(req.query.from, req.query.to)
    if (!c.ok) { res.status(400).json({ message: c.error }); return }
    res.json(await computeStats(pg, range, c.value))
    return
  }
  res.json(await computeStats(pg, range))
}
