import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, PromotionActions } from "@medusajs/framework/utils"
import { updateCartPromotionsWorkflow } from "@medusajs/medusa/core-flows"

export const PUBLIC_BF_PROMO_CODE = "BLACKFRIDAY30"
export const PUBLIC_BF_PROMO_PERCENT = 30
export const PUBLIC_BF_PROMO_ENDS_AT = "2026-12-01T00:01:00+00:00"
export const PUBLIC_BF_PROMO_LABEL = "BLACKFRIDAY30 −30%"
export const PUBLIC_BF_ALREADY_APPLIED = "BLACKFRIDAY30 is already applied on this order."
export const PUBLIC_BF_REJECT =
  "BLACKFRIDAY30 is already applied on this order, so other discount codes can't be used with this offer."
export const PUBLIC_BF_PREVIEW_HEADER = "x-orp-bfcm-preview"
export const PUBLIC_BF_STANDARD_AMOUNT = 4.99
export const PUBLIC_BF_STANDARD_FREE_FROM = 15

export function isPublicBfPromoWindow(now = Date.now()) {
  const ends = Date.parse(PUBLIC_BF_PROMO_ENDS_AT)
  return Number.isFinite(ends) && now < ends
}

export function resolvePublicBfPromoMode(env: NodeJS.ProcessEnv = process.env): "off" | "preview" | "on" {
  const raw = String(env.BFCM_PUBLIC_PROMO_MODE || "off").trim().toLowerCase()
  if (raw === "on" || raw === "1" || raw === "live" || raw === "true") return "on"
  if (raw === "preview") return "preview"
  return "off"
}

export function previewSecretValid(provided?: string | null, env: NodeJS.ProcessEnv = process.env) {
  const expected = String(env.BFCM_PUBLIC_PROMO_PREVIEW_SECRET || "")
  const got = String(provided || "")
  return Boolean(expected) && got.length === expected.length && got === expected
}

export function publicBfPromoActive(opts: { now?: number; mode?: string; preview?: boolean } = {}) {
  const now = opts.now ?? Date.now()
  if (!isPublicBfPromoWindow(now)) return false
  const mode = opts.mode || "off"
  if (mode === "on") return true
  if (mode === "preview" && opts.preview) return true
  return false
}

export function publicBfPromoActiveFromRequest(req: any) {
  const headers = req?.headers
  const header = (headers && typeof headers.get === "function"
    ? headers.get(PUBLIC_BF_PREVIEW_HEADER)
    : (typeof req?.get === "function" ? req.get(PUBLIC_BF_PREVIEW_HEADER) : undefined) || headers?.[PUBLIC_BF_PREVIEW_HEADER] || headers?.[PUBLIC_BF_PREVIEW_HEADER.toLowerCase()]) as string | undefined
  const mode = resolvePublicBfPromoMode()
  return publicBfPromoActive({ mode, preview: previewSecretValid(header) })
}

export function isPublicBfPromoCode(code?: string | null) {
  return String(code || "").trim().toUpperCase() === PUBLIC_BF_PROMO_CODE
}

export function publicBfPromoDiscount(subtotal: number) {
  const pence = Math.round(Number(subtotal || 0) * 100)
  if (pence <= 0) return 0
  return Math.round(pence * (PUBLIC_BF_PROMO_PERCENT / 100)) / 100
}

export function goodsAfterPublicBfPromo(subtotal: number) {
  const pence = Math.round(Number(subtotal || 0) * 100)
  const off = Math.round(pence * (PUBLIC_BF_PROMO_PERCENT / 100))
  return Math.max(0, pence - off) / 100
}

function moneyGbp(n: number) {
  return Math.max(0, Math.round(Number(n) * 100) / 100)
}

type PromoShipItem = {
  unit_price?: unknown
  quantity?: unknown
  subtotal?: unknown
  original_total?: unknown
  adjustments?: Array<{ code?: string; amount?: unknown }>
}

type PromoShipCart = {
  item_subtotal?: unknown
  item_total?: unknown
  items?: PromoShipItem[]
  cart?: { item_subtotal?: unknown; item_total?: unknown; items?: PromoShipItem[] }
}

function itemsSubtotal(items: PromoShipItem[]) {
  return (items || []).reduce((sum, item) => {
    const qty = Number(item?.quantity ?? 1)
    const line = item?.subtotal ?? item?.original_total ?? (Number(item?.unit_price ?? 0) * (Number.isFinite(qty) ? qty : 0))
    const n = Number(line)
    return sum + (Number.isFinite(n) ? n : 0)
  }, 0)
}

function promoOffFromItems(items: PromoShipItem[]) {
  return (items || []).reduce((sum, item) => {
    return sum + (item?.adjustments || [])
      .filter((a) => isPublicBfPromoCode(String(a.code || "")))
      .reduce((s, a) => s + Number(a.amount || 0), 0)
  }, 0)
}

/** Goods figure used for shipping while the public promo is on the cart: after 30%, before Pay by bank.
 * Never treats "missing item_subtotal + a discount" as £0. Accepts a cart or a Medusa fulfillment context. */
export function goodsForPromoShipping(input: PromoShipCart) {
  const nested = input?.cart && typeof input.cart === "object" ? input.cart : null
  const items = input?.items || nested?.items || []
  const subRaw = input?.item_subtotal ?? nested?.item_subtotal
  const subField = subRaw != null && subRaw !== "" ? Number(subRaw) : NaN
  const fromItems = itemsSubtotal(items)
  const sub = Number.isFinite(subField) && subField > 0 ? subField : fromItems

  let promoOff = promoOffFromItems(items)
  if (promoOff < 0) promoOff = -promoOff

  if (sub > 0 && promoOff > 0) return moneyGbp(sub - promoOff)

  const totalRaw = input?.item_total ?? nested?.item_total
  if (totalRaw != null && totalRaw !== "") {
    const total = Number(totalRaw)
    if (Number.isFinite(total) && total > 0) return moneyGbp(total)
  }
  if (sub > 0) return goodsAfterPublicBfPromo(sub)
  return 0
}

export async function applyPublicBfPromo(container: MedusaContainer, cartId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const load = async () => {
    const { data } = await query.graph({
      entity: "cart",
      fields: ["id", "promotions.code", "item_subtotal", "item_total", "discount_total"],
      filters: { id: cartId },
    })
    return data[0] as any
  }
  let cart = await load()
  if (!cart) throw new Error("Cart not found.")
  const codes = (cart.promotions || []).map((p: any) => String(p?.code || "").toUpperCase()).filter(Boolean)
  const others = codes.filter((c: string) => c !== PUBLIC_BF_PROMO_CODE && c !== "PAYBYBANK5")
  if (others.length) {
    await updateCartPromotionsWorkflow(container).run({
      input: { cart_id: cartId, promo_codes: others, action: PromotionActions.REMOVE },
    })
    cart = await load()
  }
  const has = (cart.promotions || []).some((p: any) => isPublicBfPromoCode(p?.code))
  if (has) return cart
  await updateCartPromotionsWorkflow(container).run({
    input: { cart_id: cartId, promo_codes: [PUBLIC_BF_PROMO_CODE], action: PromotionActions.ADD },
  })
  return (await load()) || cart
}

export function publicPromoStatusPayload(active: boolean) {
  return {
    active,
    code: PUBLIC_BF_PROMO_CODE,
    percent: PUBLIC_BF_PROMO_PERCENT,
    label: PUBLIC_BF_PROMO_LABEL,
    endsAt: PUBLIC_BF_PROMO_ENDS_AT,
    rejectMessage: PUBLIC_BF_REJECT,
    alreadyAppliedMessage: PUBLIC_BF_ALREADY_APPLIED,
    shipping: {
      ukStandardAmount: PUBLIC_BF_STANDARD_AMOUNT,
      ukStandardFreeFromGbp: PUBLIC_BF_STANDARD_FREE_FROM,
    },
  }
}
