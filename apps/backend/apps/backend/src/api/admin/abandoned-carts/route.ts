import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { listAbandonedCarts, type AbandonedFilter } from "../../../lib/admin-abandoned-carts"

/** GET /admin/abandoned-carts  (read-only). */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const q = req.query as Record<string, string | string[] | undefined>
  const one = (k: string) => String((Array.isArray(q[k]) ? q[k]![0] : q[k]) || "")
  const filter = (["open", "recovered", "all", "anonymous"].includes(one("filter")) ? one("filter") : "open") as AbandonedFilter
  const pg = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  res.json(await listAbandonedCarts(pg, {
    filter,
    days: Number(one("days") || 90),
    include_example: one("include_example") === "1" || one("include_example") === "true",
    limit: Number(one("limit") || 50),
    offset: Number(one("offset") || 0),
  }))
}
