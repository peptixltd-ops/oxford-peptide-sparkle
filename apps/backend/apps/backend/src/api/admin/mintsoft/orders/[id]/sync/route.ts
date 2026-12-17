import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { syncOrderStatus } from "../../../../../../lib/mintsoft/sync"

/** POST /admin/mintsoft/orders/:id/sync – check Mintsoft now instead of waiting for the job */
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  try {
    const { state } = await syncOrderStatus(req.scope, req.params.id)
    res.json({ state })
  } catch (e: any) {
    res.status(502).json({ message: e.message })
  }
}
