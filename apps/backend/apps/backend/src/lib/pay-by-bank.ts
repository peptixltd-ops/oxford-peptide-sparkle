import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, PromotionActions } from "@medusajs/framework/utils"
import { updateCartPromotionsWorkflow, refreshPaymentCollectionForCartWorkflow } from "@medusajs/medusa/core-flows"

export const PAY_BY_BANK_CODE = "PAYBYBANK5"
export const PAY_BY_BANK_LABEL = "Pay by bank discount"
export const PAY_BY_BANK_RATE = 0.05

/** 5% of the item total remaining after other discounts, in pounds. Shipping is not discounted. */
export function payByBankDiscount(itemTotalAfterOtherDiscounts: number) {
  const pence = Math.round(Number(itemTotalAfterOtherDiscounts || 0) * 100)
  if (pence <= 0) return 0
  return Math.round(pence * PAY_BY_BANK_RATE) / 100
}

const CART_FIELDS = [
  "id", "item_subtotal", "item_total", "discount_total", "shipping_total", "total",
  "promotions.code",
  "items.id", "items.subtotal", "items.total",
  "items.adjustments.id", "items.adjustments.code", "items.adjustments.amount",
]

async function loadCart(container: MedusaContainer, cartId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "cart", fields: CART_FIELDS, filters: { id: cartId } })
  return data[0] as any
}

function bankAdjustmentIds(cart: any): string[] {
  const ids: string[] = []
  for (const item of cart?.items || []) {
    for (const adj of item.adjustments || []) {
      if (String(adj.code || "").toUpperCase() === PAY_BY_BANK_CODE && adj.id) ids.push(adj.id)
    }
  }
  return ids
}

/**
 * Apply or remove the Pay by bank 5% item discount as a computed line adjustment
 * (so it is 5% of the remaining item total after other discounts, shipping excluded,
 * and stacks correctly with both percentage and fixed codes).
 */
export async function applyPayByBankDiscount(container: MedusaContainer, cartId: string, enabled: boolean) {
  let cart = await loadCart(container, cartId)
  if (!cart) throw new Error("Cart not found.")
  const cartMod = container.resolve(Modules.CART) as any

  const hasPromo = (cart.promotions || []).some((p: any) => String(p.code || "").toUpperCase() === PAY_BY_BANK_CODE)
  if (hasPromo) {
    await updateCartPromotionsWorkflow(container).run({
      input: { cart_id: cartId, promo_codes: [PAY_BY_BANK_CODE], action: PromotionActions.REMOVE },
    })
    cart = await loadCart(container, cartId)
  }

  const existing = bankAdjustmentIds(cart)
  if (existing.length) {
    if (typeof cartMod.softDeleteLineItemAdjustments === "function") {
      await cartMod.softDeleteLineItemAdjustments(existing)
    } else {
      await cartMod.deleteLineItemAdjustments(existing)
    }
    cart = await loadCart(container, cartId)
  }

  if (!enabled) return finalize(container, cartId)

  const itemSubtotal = Number(cart.item_subtotal ?? 0)
  const otherDiscount = (cart.items || []).reduce((sum: number, item: any) => {
    const other = (item.adjustments || [])
      .filter((a: any) => String(a.code || "").toUpperCase() !== PAY_BY_BANK_CODE)
      .reduce((s: number, a: any) => s + Number(a.amount || 0), 0)
    return sum + other
  }, 0)
  const bank = payByBankDiscount(Math.max(0, itemSubtotal - otherDiscount))
  if (!(bank > 0)) return finalize(container, cartId)

  const bankPence = Math.round(bank * 100)
  const rows = (cart.items || []).map((item: any) => {
    const sub = Math.round(Number(item.subtotal || 0) * 100)
    const other = (item.adjustments || [])
      .filter((a: any) => String(a.code || "").toUpperCase() !== PAY_BY_BANK_CODE)
      .reduce((s: number, a: any) => s + Math.round(Number(a.amount || 0) * 100), 0)
    return { id: item.id, remaining: Math.max(0, sub - other) }
  }).filter((r: { remaining: number }) => r.remaining > 0)

  const pool = rows.reduce((s: number, r: { remaining: number }) => s + r.remaining, 0)
  if (!pool) return finalize(container, cartId)

  const adjustments: Array<{ item_id: string; amount: number; code: string; description: string }> = []
  let left = bankPence
  rows.forEach((row: { id: string; remaining: number }, i: number) => {
    const share = i === rows.length - 1 ? left : Math.min(left, row.remaining, Math.round(bankPence * row.remaining / pool))
    if (share > 0) {
      adjustments.push({ item_id: row.id, amount: share / 100, code: PAY_BY_BANK_CODE, description: PAY_BY_BANK_LABEL })
      left -= share
    }
  })
  if (adjustments.length) await cartMod.addLineItemAdjustments(cartId, adjustments)
  return finalize(container, cartId)
}

async function finalize(container: MedusaContainer, cartId: string) {
  try {
    await refreshPaymentCollectionForCartWorkflow(container).run({ input: { cart_id: cartId } })
  } catch {
    // no collection yet is fine; startPayment will create one at the new total
  }
  return loadCart(container, cartId)
}
