import { AbstractFulfillmentProviderService } from "@medusajs/framework/utils"
import { goodsSubtotal, quoteShipping } from "../../lib/shipping"
import { goodsForPromoShipping, isPublicBfPromoCode, isPublicBfPromoWindow } from "../../lib/bfcm-public-promo"

class OrpFulfillmentProviderService extends AbstractFulfillmentProviderService {
  static identifier = "orp"

  async getFulfillmentOptions() {
    return [
      { id: "uk-express", method: "express" },
      { id: "uk-standard", method: "standard" },
      { id: "international", method: "international" },
    ]
  }

  async validateOption(data: Record<string, unknown>) {
    return ["express", "standard", "international"].includes(String(data?.method || data?.id))
  }

  async validateFulfillmentData(optionData: Record<string, unknown>, data: Record<string, unknown>) {
    return { ...optionData, ...data }
  }

  async canCalculate() {
    return true
  }

  async calculatePrice(optionData: Record<string, unknown>, data: Record<string, unknown>, context: Record<string, unknown>) {
    const method = String(optionData?.method || data?.method || "standard")
    const cart = fulfillmentCart(context)
    const address = (context?.shipping_address || cart.shipping_address || {}) as { country_code?: string }
    const promoOnCart = cartHasPublicPromo(cart) && isPublicBfPromoWindow()
    const goods = promoOnCart
      ? goodsForPromoShipping(cart as any)
      : goodsSubtotal(cart as { items?: Array<{ unit_price?: unknown; quantity?: unknown }>; item_total?: unknown })
    const quote = quoteShipping(goods, address.country_code || "", method, { publicPromo: promoOnCart })
    return { calculated_amount: quote.amount, is_calculated_price_tax_inclusive: false }
  }

  async createFulfillment() {
    return { data: {}, labels: [] }
  }

  async cancelFulfillment() {
    return {}
  }
}

export default OrpFulfillmentProviderService

function fulfillmentCart(context: Record<string, unknown>) {
  const nested = ((context as any).cart || {}) as Record<string, unknown>
  return {
    item_subtotal: context.item_subtotal ?? nested.item_subtotal,
    item_total: context.item_total ?? nested.item_total,
    items: (context.items || nested.items || []) as Array<Record<string, unknown>>,
    promotions: (context.promotions || nested.promotions || []) as Array<{ code?: string }>,
    shipping_address: context.shipping_address || nested.shipping_address,
  }
}

function cartHasPublicPromo(context: Record<string, unknown>) {
  const cart = "items" in context || "promotions" in context ? context : fulfillmentCart(context)
  const promotions = ((cart as any).promotions || []) as Array<{ code?: string }>
  if (promotions.some((p) => isPublicBfPromoCode(p?.code))) return true
  for (const item of ((cart as any).items || []) as Array<{ adjustments?: Array<{ code?: string }> }>) {
    if ((item.adjustments || []).some((a) => isPublicBfPromoCode(a.code))) return true
  }
  return false
}
