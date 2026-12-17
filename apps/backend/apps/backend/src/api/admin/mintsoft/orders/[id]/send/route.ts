import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getOrder, pushOrderToMintsoft, setMeta } from "../../../../../../lib/mintsoft/sync"

/**
 * POST /admin/mintsoft/orders/:id/send
 * Manually (re)send an order – clears a previous error first and ignores the payment rule,
 * so staff can push e.g. a bank-transfer order they've checked by hand.
 */
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const order = await getOrder(req.scope, req.params.id)
  if (!order) return res.status(404).json({ message: "Order not found" })

  if (order.metadata?.mintsoft_status === "error") {
    await setMeta(req.scope, order, { mintsoft_status: null, mintsoft_error: null })
  }
  const result = await pushOrderToMintsoft(req.scope, order.id, { force: true })
  res.status(result.ok || result.skipped ? 200 : 422).json(result)
}
