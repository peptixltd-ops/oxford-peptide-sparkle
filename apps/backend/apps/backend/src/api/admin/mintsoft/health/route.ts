import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MINTSOFT_MODULE } from "../../../../modules/mintsoft"
import type MintsoftModuleService from "../../../../modules/mintsoft/service"

/** GET /admin/mintsoft/health – checks credentials and that the warehouse id exists */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const mintsoft = req.scope.resolve<MintsoftModuleService>(MINTSOFT_MODULE)
  const { warehouseId, sendOn, stockSync, useWebhooks, startDate, orderPrefix } = mintsoft.config
  try {
    const warehouses = await mintsoft.client.getWarehouses()
    const wh = (warehouses ?? []).find((w: any) => Number(w.ID ?? w.Id) === Number(warehouseId))
    res.json({
      ok: !!wh,
      warehouse: wh ? { id: warehouseId, name: wh.Name } : null,
      message: wh ? "Connected" : `Warehouse ${warehouseId ?? "(unset)"} not found`,
      settings: { sendOn, stockSync, useWebhooks, startDate, orderPrefix },
    })
  } catch (e: any) {
    res.status(502).json({ ok: false, message: e.message })
  }
}
