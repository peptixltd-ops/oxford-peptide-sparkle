import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { getAbandonedCart } from "../../../../lib/admin-abandoned-carts"

/** GET /admin/abandoned-carts/:id  (read-only). */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const pg = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const cart = await getAbandonedCart(pg, String(req.params.id || ""))
  if (!cart) {
    res.status(404).json({ message: "Cart not found" })
    return
  }
  res.json({ cart })
}
