import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { markCancelledInMintsoft } from "../../../../lib/mintsoft/sync"
import { authorised, findMedusaOrderId } from "../_shared"

/** POST /hooks/mintsoft/cancel?token=SECRET – flags the order; doesn't refund or cancel in Medusa */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  if (!authorised(req)) return res.status(401).json({ message: "unauthorised" })
  const ms: any = Array.isArray(req.body) ? req.body[0] : req.body
  const orderId = await findMedusaOrderId(req, ms)
  if (orderId) await markCancelledInMintsoft(req.scope, orderId)
  return res.status(200).json({ ok: true })
}
