import crypto from "crypto"
import type { MedusaRequest } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MINTSOFT_MODULE } from "../../../modules/mintsoft"
import type MintsoftModuleService from "../../../modules/mintsoft/service"

/** Mintsoft can't sign callbacks, so we put a shared secret in the URL (?token=...) */
export function authorised(req: MedusaRequest): boolean {
  const mintsoft = req.scope.resolve<MintsoftModuleService>(MINTSOFT_MODULE)
  const secret = mintsoft.config.webhookSecret
  if (!secret) return false
  const given =
    String((req.query as any)?.token ?? "") ||
    String(req.headers["authorization"] ?? "").replace(/^Bearer\s+/i, "")
  const a = Buffer.from(given)
  const b = Buffer.from(secret)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

/** Find the Medusa order a Mintsoft payload belongs to */
export async function findMedusaOrderId(req: MedusaRequest, ms: any): Promise<string | undefined> {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const mintsoft = req.scope.resolve<MintsoftModuleService>(MINTSOFT_MODULE)

  const ext = String(ms?.ExternalOrderReference ?? "")
  if (ext.startsWith("order_")) return ext

  const num = String(ms?.OrderNumber ?? ms?.SourceOrderId ?? "")
  const prefix = mintsoft.config.orderPrefix
  if (num && num.startsWith(prefix)) {
    const displayId = Number(num.slice(prefix.length))
    if (Number.isInteger(displayId)) {
      const { data } = await query.graph({ entity: "order", fields: ["id"], filters: { display_id: displayId } as any })
      return (data[0] as any)?.id
    }
  }
  return undefined
}
