import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { applyDespatch } from "../../../../lib/mintsoft/sync"
import { authorised, findMedusaOrderId } from "../_shared"

/**
 * POST /hooks/mintsoft/despatch?token=SECRET
 * Mintsoft calls this when an order is despatched, with the same JSON as GET /api/Order/{id}.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  if (!authorised(req)) return res.status(401).json({ message: "unauthorised" })
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const ms: any = Array.isArray(req.body) ? req.body[0] : req.body

  const orderId = await findMedusaOrderId(req, ms)
  if (!orderId) {
    logger.warn(`[mintsoft] despatch webhook for unknown order ${ms?.OrderNumber ?? "?"}`)
    return res.status(200).json({ ok: true, ignored: true })
  }
  try {
    const result = await applyDespatch(req.scope, orderId, ms)
    return res.status(200).json({ ok: true, ...result })
  } catch (e: any) {
    logger.error(`[mintsoft] despatch webhook failed for ${orderId}: ${e.message}`)
    // 500 so Mintsoft retries; the polling job is also a backstop
    return res.status(500).json({ ok: false, message: e.message })
  }
}
