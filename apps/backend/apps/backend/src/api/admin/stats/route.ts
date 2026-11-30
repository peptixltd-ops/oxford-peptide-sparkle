import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { RANGES, computeStats, type RangeKey } from "../../../lib/admin-stats"

/** GET /admin/stats?range=today|7d|30d|90d|ytd|all  (read-only; blocked for the delivery account by middleware). */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const r = String(req.query.range || "30d") as RangeKey
  const range = RANGES.includes(r) ? r : "30d"
  const pg = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  res.json(await computeStats(pg, range))
}
