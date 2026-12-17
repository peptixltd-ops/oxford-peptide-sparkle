import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { hmacHex } from "../../../../lib/payment-safety"

/**
 * Express checkout: the wallet sheet on the payments site collects the buyer's shipping/billing contact and stores it on the
 * card session. This answers the storefront with that contact (and whether the session is paid) for the cart's own session only.
 * Signed like the provider's calls: POST {paySite}/wp-json/maef/v1/embed-status with X-MAEF-Signature = HMAC_SHA256(secret, body).
 */
export async function POST(req: MedusaRequest<{ cart_id?: string }>, res: MedusaResponse) {
  const secret = String(process.env.AE_PAY_SECRET || "")
  const site = String(process.env.AE_PAY_SITE || "").replace(/\/$/, "")
  const cartId = String(req.body?.cart_id || "")
  if (!secret || !site) { res.status(404).json({ message: "Card checkout is not available." }); return }
  if (!/^cart_[A-Za-z0-9]+$/.test(cartId)) { res.status(400).json({ message: "cart_id required." }); return }
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: ["id", "payment_collection.payment_sessions.provider_id", "payment_collection.payment_sessions.data"],
    filters: { id: cartId },
  })
  const sessions = (data?.[0] as any)?.payment_collection?.payment_sessions || []
  const own = sessions.find((s: any) => s.provider_id === "pp_squarecard_squarecard")
  const token = String(own?.data?.session_token || "")
  if (!token) { res.status(404).json({ message: "No card session on this cart." }); return }
  const raw = JSON.stringify({ session_token: token, timestamp: Math.floor(Date.now() / 1000) })
  const r = await fetch(`${site}/wp-json/maef/v1/embed-status`, {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", "X-MAEF-Signature": hmacHex(secret, raw) }, body: raw,
  })
  const d: any = await r.json().catch(() => ({}))
  if (!r.ok) { res.status(502).json({ message: `Payments site answered HTTP ${r.status}` }); return }
  res.json({ paid: Boolean(d.paid), status: String(d.status || "unknown"), amount: Number(d.amount || 0), buyer: d.buyer && typeof d.buyer === "object" ? d.buyer : null })
}
