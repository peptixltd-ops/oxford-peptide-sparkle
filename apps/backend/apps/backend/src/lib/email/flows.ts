import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getVariantAvailability } from "@medusajs/framework/utils"
import { EMAIL_FLOWS_MODULE } from "../../modules/email-flows"
import { ITEM_FIELDS, cartRestoreUrl, firstName, mapItems } from "./data"
import { sendOnce } from "./send"

const MIN = 60_000
const H = 60 * MIN
const D = 24 * H

/** Shopify Flow timings, copied from the live workflows. */
export const CHECKOUT_STEPS = [
  { step: 1, delay: 20 * MIN, template: "marketing.abandoned_checkout_1" },
  { step: 2, delay: 3 * H, template: "marketing.abandoned_checkout_2" },
  { step: 3, delay: 6 * H, template: "marketing.abandoned_checkout_3" },
  { step: 4, delay: 24 * H, template: "marketing.abandoned_checkout_4" }, // Saved10
  { step: 5, delay: 72 * H, template: "marketing.abandoned_checkout_5" }, // COMEBACK20
]
const CHECKOUT_LAST_WINDOW = 24 * H // step 5 is sent until 96 h; older carts are ignored
export const CART_DELAY = 4 * H
export const CART_COOLDOWN = 14 * D
export const POST_PURCHASE_DAYS = 25
export const WINBACK_DAYS = 60
const ORDER_WINDOW = 7 * D // late-job grace for the day-25/day-60 emails

type Svc = any
type Summary = Record<string, Record<string, number>>
export type FlowOpts = { emailFilter?: (email: string) => boolean; since?: Date; abandonedOpenSince?: Date }
let OPTS: FlowOpts = {}
const included = (email: string) => !OPTS.emailFilter || OPTS.emailFilter(email)
const bump = (s: Summary, flow: string, r: string) => ((s[flow] ||= {})[r] = (s[flow][r] || 0) + 1)
const lc = (e?: string | null) => String(e || "").trim().toLowerCase()

/**
 * Flows only act on carts/orders after this moment so the first deploy cannot
 * email historic Shopify customers. EMAIL_FLOWS_SINCE (ISO) wins; otherwise the
 * first run records "now" in email_send (key meta:flows_since).
 */
export async function flowsSince(container: MedusaContainer, now: Date): Promise<Date> {
  if (process.env.EMAIL_FLOWS_SINCE) return new Date(process.env.EMAIL_FLOWS_SINCE)
  const flows: Svc = container.resolve(EMAIL_FLOWS_MODULE)
  const [row] = await flows.listEmailSends({ key: "meta:flows_since" }, { take: 1 })
  if (row) return new Date(row.metadata?.since)
  await flows.createEmailSends({ key: "meta:flows_since", flow: "meta", template: "-", email: "-", status: "skipped", reason: "flows start marker", metadata: { since: now.toISOString() } })
  return now
}

/**
 * When the abandoned-checkout consent gate was opened (anyone who entered an
 * email at checkout, not only newsletter subscribers). Carts created before
 * this moment are never emailed under the new rule, so previously skipped
 * baskets are not mailed retroactively. ABANDONED_OPEN_SINCE (ISO) wins;
 * otherwise the first run after deploy records "now" in email_send
 * (key meta:abandoned_open_since). Does not change meta:flows_since, so
 * post-purchase and win-back keep their original cutover.
 */
export const ABANDONED_OPEN_KEY = "meta:abandoned_open_since"
export async function abandonedOpenSince(container: MedusaContainer, now: Date): Promise<Date> {
  if (process.env.ABANDONED_OPEN_SINCE) return new Date(process.env.ABANDONED_OPEN_SINCE)
  const flows: Svc = container.resolve(EMAIL_FLOWS_MODULE)
  const [row] = await flows.listEmailSends({ key: ABANDONED_OPEN_KEY }, { take: 1 })
  if (row) return new Date(row.metadata?.since)
  await flows.createEmailSends({ key: ABANDONED_OPEN_KEY, flow: "meta", template: "-", email: "-", status: "skipped", reason: "abandoned checkout open-gate start marker", metadata: { since: now.toISOString() } })
  return now
}

async function inStockCount(container: MedusaContainer, cart: any) {
  const ids = (cart.items || []).map((i: any) => i.variant_id).filter(Boolean)
  if (!ids.length) return 0
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const salesChannel = cart.sales_channel_id
  if (!salesChannel) return ids.length
  const avail = await getVariantAvailability(query as any, { variant_ids: ids, sales_channel_id: salesChannel })
  return ids.filter((id: string) => avail[id] && (avail[id].availability === null || Number(avail[id].availability) > 0)).length
}

async function orderedSince(container: MedusaContainer, email: string, since: Date) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "order", fields: ["id"], filters: { email, created_at: { $gte: since } } as any, pagination: { take: 1 } })
  return data.length > 0
}

async function newerCart(container: MedusaContainer, cart: any, checkoutOnly: boolean) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: ["id", "shipping_address.id", "created_at"],
    filters: { email: cart.email, created_at: { $gt: cart.created_at }, id: { $ne: cart.id } } as any,
  })
  return data.some((c: any) => (checkoutOnly ? Boolean(c.shipping_address?.id) : true))
}

const CART_FIELDS = [
  "id", "email", "currency_code", "total", "item_total", "created_at", "updated_at", "completed_at", "sales_channel_id", "customer_id",
  "shipping_address.id", "shipping_address.first_name", "customer.first_name", "customer.email", ...ITEM_FIELDS,
]

async function candidateCarts(container: MedusaContainer, from: Date, to: Date) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: CART_FIELDS,
    filters: { completed_at: null, updated_at: { $gte: from, $lte: to } } as any,
  })
  return data as any[]
}

export async function runAbandonedCheckout(container: MedusaContainer, now: Date, since: Date, s: Summary, openSince: Date = since) {
  const oldest = new Date(Math.max(since.getTime(), openSince.getTime(), now.getTime() - CHECKOUT_STEPS[4].delay - CHECKOUT_LAST_WINDOW))
  const carts = await candidateCarts(container, oldest, new Date(now.getTime() - CHECKOUT_STEPS[0].delay))
  for (const cart of carts) {
    if (new Date(cart.created_at).getTime() < openSince.getTime()) continue // new gate must not mail pre-deploy carts
    const email = lc(cart.email || cart.customer?.email)
    if (!email || !included(email) || !cart.shipping_address?.id) continue // a checkout = cart with email + address
    const age = now.getTime() - new Date(cart.updated_at).getTime()
    const due = [...CHECKOUT_STEPS].reverse().find((st) => age >= st.delay)
    if (!due) continue
    const key = `abandoned_checkout:${cart.id}:${due.step}`
    const flow = "abandoned_checkout"
    const skip = async (reason: string) => {
      bump(s, flow, `skip_${reason}`)
    }
    if (!(Number(cart.total) > 0)) { await skip("zero_total"); continue }
    if (await orderedSince(container, email, new Date(cart.created_at))) { await skip("ordered"); continue }
    if (await newerCart(container, { ...cart, email }, true)) { await skip("newer_checkout"); continue }
    if ((await inStockCount(container, cart)) < 1) { await skip("out_of_stock"); continue }
    const r = await sendOnce(container, {
      key, flow, template: due.template, email, ref_id: cart.id,
      data: {
        cart_id: cart.id, step: due.step, first_name: firstName(cart.shipping_address?.first_name, cart.customer?.first_name),
        currency: cart.currency_code, items: mapItems(cart.items), cart_url: cartRestoreUrl(cart.id),
      },
    })
    bump(s, flow, `step${due.step}_${r}`)
  }
}

export async function runAbandonedCart(container: MedusaContainer, now: Date, since: Date, s: Summary) {
  const flows: Svc = container.resolve(EMAIL_FLOWS_MODULE)
  const from = new Date(Math.max(since.getTime(), now.getTime() - CART_DELAY - D))
  const carts = await candidateCarts(container, from, new Date(now.getTime() - CART_DELAY))
  const flow = "abandoned_cart"
  for (const cart of carts) {
    const email = lc(cart.email || cart.customer?.email)
    if (!email || !included(email) || cart.shipping_address?.id || !(cart.items || []).length) continue // checkout carts belong to the checkout series
    if (await orderedSince(container, email, new Date(cart.created_at))) { bump(s, flow, "skip_ordered"); continue }
    if (await newerCart(container, { ...cart, email }, false)) { bump(s, flow, "skip_newer_activity"); continue }
    const recent = await flows.listEmailSends({
      email, status: "sent", flow: ["abandoned_cart", "abandoned_checkout"], sent_at: { $gte: new Date(now.getTime() - CART_COOLDOWN) },
    } as any, { take: 1 })
    if (recent.length) { bump(s, flow, "skip_cooldown_14d"); continue }
    if ((await inStockCount(container, cart)) < 1) { bump(s, flow, "skip_out_of_stock"); continue }
    const r = await sendOnce(container, {
      key: `abandoned_cart:${cart.id}`, flow, template: "marketing.abandoned_cart", email, ref_id: cart.id,
      data: { cart_id: cart.id, first_name: firstName(cart.customer?.first_name), currency: cart.currency_code, items: mapItems(cart.items), cart_url: cartRestoreUrl(cart.id) },
    })
    bump(s, flow, r)
  }
}

async function ordersAged(container: MedusaContainer, now: Date, since: Date, days: number) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const to = new Date(now.getTime() - days * D)
  const from = new Date(Math.max(to.getTime() - ORDER_WINDOW, process.env.EMAIL_FLOWS_INCLUDE_IMPORTED_ORDERS === "true" ? 0 : since.getTime()))
  if (from >= to) return []
  const { data } = await query.graph({
    entity: "order",
    fields: ["id", "email", "status", "created_at", "metadata", "shipping_address.first_name", "customer.first_name"],
    filters: { created_at: { $gte: from, $lt: to } } as any,
  })
  return (data as any[]).filter(
    (o) => o.email && included(lc(o.email)) && o.status !== "canceled" && (process.env.EMAIL_FLOWS_INCLUDE_IMPORTED_ORDERS === "true" || !o.metadata?.imported_from)
  )
}

export async function runPostPurchase(container: MedusaContainer, now: Date, since: Date, s: Summary) {
  const flow = "post_purchase_d25"
  for (const o of await ordersAged(container, now, since, POST_PURCHASE_DAYS)) {
    const r = await sendOnce(container, {
      key: `${flow}:${o.id}`, flow, template: "marketing.post_purchase_d25", email: lc(o.email), ref_id: o.id,
      data: { order_id: o.id, first_name: firstName(o.shipping_address?.first_name, o.customer?.first_name) },
    })
    bump(s, flow, r)
  }
}

export async function runWinback(container: MedusaContainer, now: Date, since: Date, s: Summary) {
  const flow = "winback_d60"
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  for (const o of await ordersAged(container, now, since, WINBACK_DAYS)) {
    const email = lc(o.email)
    // Shopify condition: customer number of orders = 1 (all orders, imported ones included)
    const { data: all } = await query.graph({ entity: "order", fields: ["id", "status"], filters: { email } })
    const count = (all as any[]).filter((x) => x.status !== "canceled").length
    if (count !== 1) { bump(s, flow, "skip_order_count_" + count); continue }
    const r = await sendOnce(container, {
      key: `${flow}:${o.id}`, flow, template: "marketing.winback_d60", email, ref_id: o.id,
      data: { order_id: o.id, first_name: firstName(o.shipping_address?.first_name, o.customer?.first_name) },
    })
    bump(s, flow, r)
  }
}

export async function runEmailFlows(container: MedusaContainer, now = new Date(), opts: FlowOpts = {}) {
  const summary: Summary = {}
  if (process.env.EMAIL_FLOWS_ENABLED === "false") return { disabled: true, summary }
  OPTS = opts
  const since = opts.since || (await flowsSince(container, now))
  // Tests pass opts.since and need to backdate carts; production records a fresh marker at first run after deploy.
  const openSince = opts.abandonedOpenSince ?? (opts.since ? since : await abandonedOpenSince(container, now))
  await runAbandonedCheckout(container, now, since, summary, openSince)
  await runAbandonedCart(container, now, since, summary)
  await runPostPurchase(container, now, since, summary)
  await runWinback(container, now, since, summary)
  return { since: since.toISOString(), summary }
}
