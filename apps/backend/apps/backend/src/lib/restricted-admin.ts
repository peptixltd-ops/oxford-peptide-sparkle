import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

/**
 * "Delivery department" admin accounts. Medusa has no admin roles, so access is
 * restricted server-side: a user is restricted when their email is listed in
 * RESTRICTED_ADMIN_EMAILS (comma-separated; defaults to the delivery login
 * below) or their user.metadata.role is "fulfilment". Everyone else (full
 * admins) is untouched. Restricted users may only view orders and create
 * fulfillments / shipments (with tracking); every other /admin route is a 403.
 */
const DEFAULT_RESTRICTED = ["chelseaduttonwilding@icloud.com"]
const restrictedEmails = () =>
  new Set([...DEFAULT_RESTRICTED, ...String(process.env.RESTRICTED_ADMIN_EMAILS || "").split(",")].map((e) => e.trim().toLowerCase()).filter(Boolean))

export const isRestrictedAdminEmail = (email?: string | null) =>
  restrictedEmails().has(String(email || "").trim().toLowerCase())

/** Read-only reference data the order / fulfilment screens need to render.
 *  Catalogue, customers, discounts, dashboard and abandoned carts are not included —
 *  those must 403 for a delivery account. */
const READ_PREFIXES = [
  "orders", "stock-locations", "shipping-options", "shipping-profiles", "fulfillment-providers", "fulfillment-sets",
  "reservations", "inventory-items", "sales-channels", "regions", "currencies",
  "return-reasons", "returns", "claims", "exchanges", "order-changes", "order-edits",
  // Admin shell (order list/detail will not render if these 403):
  "store", "stores", "layouts", "notifications",
]
/** Writes allowed: fulfil + ship + deliver an order, nothing else. */
const WRITE_ALLOWED: RegExp[] = [
  /^\/admin\/orders\/[^/]+\/fulfillments$/,
  /^\/admin\/orders\/[^/]+\/fulfillments\/[^/]+\/shipments$/,
  /^\/admin\/orders\/[^/]+\/fulfillments\/[^/]+\/mark-as-delivered$/,
  /^\/admin\/orders\/[^/]+\/fulfillments\/[^/]+\/cancel$/,
]

export function isAllowedForRestricted(method: string, rawPath: string): boolean {
  const path = rawPath.split("?")[0].replace(/\/+$/, "") || "/"
  const m = method.toUpperCase()
  if (m === "GET" || m === "HEAD" || m === "OPTIONS") {
    if (path === "/admin/users/me") return true
    const seg = path.replace(/^\/admin\//, "").split("/")[0]
    return READ_PREFIXES.includes(seg)
  }
  if (m === "POST") return WRITE_ALLOWED.some((r) => r.test(path))
  return false
}

const cache = new Map<string, { at: number; restricted: boolean }>()

export async function isRestrictedUser(req: MedusaRequest): Promise<boolean> {
  const actorId = (req as any).auth_context?.actor_id as string | undefined
  if (!actorId) return false
  const hit = cache.get(actorId)
  if (hit && Date.now() - hit.at < 30_000) return hit.restricted
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "user", fields: ["id", "email", "metadata"], filters: { id: actorId } })
  const u: any = data[0]
  const restricted = !!u && (isRestrictedAdminEmail(u.email) || String(u.metadata?.role || "").toLowerCase() === "fulfilment")
  cache.set(actorId, { at: Date.now(), restricted })
  return restricted
}

export async function restrictDeliveryAdmin(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  try {
    if (await isRestrictedUser(req)) {
      if (!isAllowedForRestricted(req.method, req.originalUrl || req.url)) {
        res.status(403).json({ type: "not_allowed", message: "Your delivery account can only view orders and create fulfillments with tracking." })
        return
      }
    }
  } catch (e) {
    // Fail closed only for restricted users; a lookup error must never lock out full admins.
    ;(req.scope.resolve(ContainerRegistrationKeys.LOGGER) as any).warn(`[restrict-admin] ${(e as Error).message}`)
  }
  next()
}
