import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  applyPublicBfPromo,
  publicBfPromoActiveFromRequest,
  publicPromoStatusPayload,
} from "../../../../lib/bfcm-public-promo"

/** GET /store/orp/public-promo — whether the public Black Friday offer is on for this request. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json(publicPromoStatusPayload(publicBfPromoActiveFromRequest(req)))
}

/** POST /store/orp/public-promo { cart_id } — auto-apply BLACKFRIDAY30 when the offer is on. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const active = publicBfPromoActiveFromRequest(req)
  if (!active) {
    res.json({ ...publicPromoStatusPayload(false), applied: false })
    return
  }
  const body = (req.body || {}) as { cart_id?: string }
  const cartId = String(body.cart_id || "")
  if (!cartId.startsWith("cart_")) {
    res.status(400).json({ message: "Missing cart." })
    return
  }
  try {
    const cart = await applyPublicBfPromo(req.scope, cartId)
    res.json({
      ...publicPromoStatusPayload(true),
      applied: true,
      cart_id: cart.id,
      item_subtotal: cart.item_subtotal,
      item_total: cart.item_total,
      discount_total: cart.discount_total,
    })
  } catch (err) {
    res.status(400).json({ message: err instanceof Error ? err.message : "Could not apply BLACKFRIDAY30." })
  }
}
