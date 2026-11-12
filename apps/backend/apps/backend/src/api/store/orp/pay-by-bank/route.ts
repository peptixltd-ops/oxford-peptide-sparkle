import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { applyPayByBankDiscount } from "../../../../lib/pay-by-bank"

/** POST /store/orp/pay-by-bank { cart_id, enabled } — apply or remove the Pay by bank 5% item discount. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as { cart_id?: string; enabled?: boolean }
  const cartId = String(body.cart_id || "")
  if (!cartId.startsWith("cart_")) {
    res.status(400).json({ message: "Missing cart." })
    return
  }
  try {
    const cart = await applyPayByBankDiscount(req.scope, cartId, Boolean(body.enabled))
    res.json({
      cart_id: cart.id,
      total: cart.total,
      discount_total: cart.discount_total,
      item_subtotal: cart.item_subtotal,
      item_total: cart.item_total,
      shipping_total: cart.shipping_total,
    })
  } catch (err) {
    res.status(400).json({ message: err instanceof Error ? err.message : "Could not apply Pay by bank discount." })
  }
}
