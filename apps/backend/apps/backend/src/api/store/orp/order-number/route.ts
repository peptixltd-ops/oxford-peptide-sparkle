import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { assignOrderNumber } from "../../../../lib/order-number"

/**
 * GET /store/orp/order-number?ref=<order id | display_id>
 * For the checkout confirmation page only: answers just for orders created in
 * the last 6 hours and returns the #PP number and the customer email.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const ref = String(req.query.ref || "")
  const pg = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const isId = ref.startsWith("order_")
  if (!isId && !/^\d+$/.test(ref)) return res.status(400).json({ message: "bad ref" })
  const r = await pg.raw(
    `select id, email from "order" where deleted_at is null and created_at > now() - interval '6 hours' and ${isId ? "id = ?" : "display_id = ?"} limit 1`,
    [isId ? ref : Number(ref)],
  )
  if (!r.rows[0]) return res.status(404).json({ message: "not found" })
  res.json({ order_number: await assignOrderNumber(req.scope, r.rows[0].id), email: r.rows[0].email || null })
}
