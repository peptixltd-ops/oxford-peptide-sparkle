import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MINTSOFT_MODULE } from "../../../../../modules/mintsoft"
import type MintsoftModuleService from "../../../../../modules/mintsoft/service"
import { extractTracking, getOrder, mintsoftState } from "../../../../../lib/mintsoft/sync"

/** GET /admin/mintsoft/orders/:id – what we know locally plus a live look at Mintsoft */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const mintsoft = req.scope.resolve<MintsoftModuleService>(MINTSOFT_MODULE)
  const order = await getOrder(req.scope, req.params.id)
  if (!order) return res.status(404).json({ message: "Order not found" })

  const meta = order.metadata ?? {}
  const local = {
    mintsoft_order_id: meta.mintsoft_order_id ?? null,
    mintsoft_order_number: meta.mintsoft_order_number ?? null,
    status: meta.mintsoft_status ?? "not_sent",
    error: meta.mintsoft_error ?? null,
    sent_at: meta.mintsoft_sent_at ?? null,
    despatched_at: meta.mintsoft_despatched_at ?? null,
    tracking_number: meta.mintsoft_tracking_number ?? null,
    tracking_url: meta.mintsoft_tracking_url ?? null,
  }

  let live: any = null
  if (meta.mintsoft_order_id && mintsoft.isConfigured) {
    try {
      const ms = await mintsoft.client.getOrder(meta.mintsoft_order_id)
      const names = await mintsoft.statusNames().catch(() => new Map<number, string>())
      live = {
        state: await mintsoftState(req.scope, ms),
        status_name: names.get(Number(ms?.OrderStatusId)) ?? ms?.OrderStatus ?? null,
        tracking: extractTracking(ms),
      }
    } catch (e: any) {
      live = { error: e.message }
    }
  }

  res.json({ configured: mintsoft.isConfigured, send_on: mintsoft.config.sendOn, local, live })
}
