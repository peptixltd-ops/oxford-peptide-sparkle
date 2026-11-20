import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import {
  capturePaymentWorkflow, createOrderFulfillmentWorkflow, createOrderShipmentWorkflow, refundPaymentWorkflow,
} from "@medusajs/medusa/core-flows"
import { EMAIL_FLOWS_MODULE } from "../modules/email-flows"
import { NEWSLETTER_MODULE } from "../modules/newsletter"
import { runEmailFlows } from "../lib/email/flows"
import { unsubscribeUrl } from "../lib/email/unsubscribe"

/**
 * Staging trigger test for the email flows. Uses @example.com recipients only,
 * the sandbox payment provider (no charges) and whichever notification provider
 * is configured (local file outbox while RESEND_API_KEY is unset).
 *   npx medusa exec ./src/scripts/test-email-flows.ts
 */
const API = process.env.TEST_BACKEND_URL || "http://localhost:9000"
const MIN = 60_000, H = 60 * MIN, D = 24 * H

export default async function testEmailFlows({ container }: ExecArgs) {
  if (process.env.RESEND_API_KEY && !process.env.EMAIL_ALLOWED_RECIPIENTS) throw new Error("Refusing: RESEND_API_KEY set without EMAIL_ALLOWED_RECIPIENTS")
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION) as any
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const flows = container.resolve(EMAIL_FLOWS_MODULE) as any
  const newsletter = container.resolve(NEWSLETTER_MODULE) as any
  const [{ token: pk }] = (await pg("api_key").where({ type: "publishable" }).whereNull("revoked_at").select("token")) as any[]
  const run = Date.now().toString(36)
  const mail = (n: string) => `flowtest-${run}-${n}@example.com`
  const results: Array<[string, boolean, string]> = []
  const check = (name: string, ok: boolean, detail = "") => { results.push([name, ok, detail]); console.log(`${ok ? "PASS" : "FAIL"}  ${name} ${detail}`) }

  const store = async (path: string, body?: unknown) => {
    const r = await fetch(`${API}${path}`, { method: body ? "POST" : "GET", headers: { "content-type": "application/json", "x-publishable-api-key": pk }, body: body ? JSON.stringify(body) : undefined })
    const j: any = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(`${path} ${r.status} ${j.message}`)
    return j
  }
  const { data: [region] } = await query.graph({ entity: "region", fields: ["id"] })
  const { data: variants } = await query.graph({ entity: "product_variant", fields: ["id", "title", "product.handle"], filters: { title: "10mg" } })
  const variant = (variants as any[]).find((v) => v.product?.handle === "retatrutide") || variants[0]

  async function cart(email: string, opts: { address?: boolean; first_name?: string } = {}) {
    const { cart } = await store("/store/carts", { region_id: region.id, email })
    await store(`/store/carts/${cart.id}/line-items`, { variant_id: variant.id, quantity: 1 })
    if (opts.address !== false) {
      await store(`/store/carts/${cart.id}`, { shipping_address: { first_name: opts.first_name || "Flow", last_name: "Test", address_1: "1 Test Street", city: "London", postal_code: "SW1A 1AA", country_code: "gb", phone: "+447700900123" } })
    }
    return cart.id as string
  }
  async function placeOrder(email: string) {
    const id = await cart(email)
    const { shipping_options } = await store(`/store/shipping-options?cart_id=${id}`)
    await store(`/store/carts/${id}/shipping-methods`, { option_id: shipping_options.find((o: any) => /Standard/.test(o.name))?.id || shipping_options[0].id })
    const { payment_collection } = await store("/store/payment-collections", { cart_id: id })
    await store(`/store/payment-collections/${payment_collection.id}/payment-sessions`, { provider_id: "pp_sandbox_sandbox", data: { approved: true, last4: "4242" } })
    const done = await store(`/store/carts/${id}/complete`, {})
    if (done.type !== "order") throw new Error(`complete failed: ${JSON.stringify(done).slice(0, 300)}`)
    return done.order.id as string
  }
  const backdateCart = (id: string, ms: number) => pg("cart").where({ id }).update({ updated_at: new Date(Date.now() - ms), created_at: new Date(Date.now() - ms - MIN) })
  const backdateOrder = (id: string, ms: number) => pg("order").where({ id }).update({ created_at: new Date(Date.now() - ms) })
  const sends = (email: string) => flows.listEmailSends({ email }, { order: { created_at: "ASC" } })
  const opts = { since: new Date(Date.now() - 120 * D), emailFilter: (e: string) => e.startsWith(`flowtest-${run}-`) }
  const consent = (email: string) => newsletter.createSubscribers({ email, source: "staging-test", code: "OXFORDWELCOME10" })
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

  // 1. Abandoned checkout: 5 steps at 20m/3h/6h/24h/72h, never twice.
  const a = mail("checkout"); await consent(a)
  const ca = await cart(a, { first_name: "Bob" })
  for (const [label, age, step] of [["20m", 25 * MIN, 1], ["3h", 3 * H + 5 * MIN, 2], ["6h", 6 * H + 5 * MIN, 3], ["24h", 24 * H + 5 * MIN, 4], ["72h", 72 * H + 5 * MIN, 5]] as const) {
    await backdateCart(ca, age)
    await runEmailFlows(container, new Date(), opts)
    await runEmailFlows(container, new Date(), opts) // second run must not resend
    const rows = (await sends(a)).filter((r: any) => r.key === `abandoned_checkout:${ca}:${step}`)
    check(`abandoned checkout step ${step} at ${label}`, rows.length === 1 && rows[0].status === "sent", rows.map((r: any) => r.status).join(","))
  }
  check("abandoned checkout: exactly 5 sends", (await sends(a)).filter((r: any) => r.status === "sent").length === 5)

  // 2. Stops once the customer orders.
  const b = mail("ordered"); await consent(b)
  const cb = await cart(b); await backdateCart(cb, 25 * MIN)
  await placeOrder(b)
  await runEmailFlows(container, new Date(), opts)
  check("abandoned checkout stops after an order", !(await sends(b)).some((r: any) => r.flow === "abandoned_checkout"))

  // 3. Abandoned checkout is sent without newsletter consent (UK-compliant open gate).
  const c = mail("noconsent")
  const cc = await cart(c); await backdateCart(cc, 25 * MIN)
  await runEmailFlows(container, new Date(), opts)
  const sc = await sends(c)
  check("abandoned checkout sent without newsletter consent", sc.length === 1 && sc[0].status === "sent" && sc[0].template === "marketing.abandoned_checkout_1", sc.map((r: any) => `${r.status}:${r.reason || ""}`).join(","))

  // 3b. Bare abandoned cart (no checkout started) still requires marketing consent.
  const cn = mail("cart-noconsent")
  const ccn = await cart(cn, { address: false }); await backdateCart(ccn, 4 * H + 5 * MIN)
  await runEmailFlows(container, new Date(), opts)
  const scn = await sends(cn)
  check("abandoned cart without consent still skipped", scn.length === 1 && scn[0].status === "skipped" && scn[0].reason === "no_consent", scn.map((r: any) => `${r.status}:${r.reason}`).join(","))

  // 4. Unsubscribed (via the real link) -> skipped.
  const u = mail("unsub"); await consent(u)
  const unsub = await fetch(unsubscribeUrl(u).replace(/^https?:\/\/[^/]+/, API))
  const cu = await cart(u); await backdateCart(cu, 25 * MIN)
  await runEmailFlows(container, new Date(), opts)
  const su = await sends(u)
  check("unsubscribe link works and blocks marketing", unsub.status === 200 && su[0]?.status === "skipped" && String(su[0]?.reason).startsWith("suppressed"), `${unsub.status} ${su[0]?.reason}`)

  // 5. Out of stock -> skipped (inventory set to 0 temporarily if the variant is managed).
  // 6. Abandoned cart (no checkout started) at 4h, then 14-day cooldown.
  const e = mail("cart"); await consent(e)
  const ce = await cart(e, { address: false }); await backdateCart(ce, 4 * H + 5 * MIN)
  await runEmailFlows(container, new Date(), opts)
  check("abandoned cart sent at 4h", (await sends(e)).some((r: any) => r.key === `abandoned_cart:${ce}` && r.status === "sent"))
  const ce2 = await cart(e, { address: false }); await backdateCart(ce2, 4 * H + 5 * MIN)
  await pg("cart").where({ id: ce }).update({ created_at: new Date(Date.now() - 10 * D) }) // make ce2 the newest cart
  await runEmailFlows(container, new Date(), opts)
  check("abandoned cart 14-day cooldown", !(await sends(e)).some((r: any) => r.key === `abandoned_cart:${ce2}`))
  const ce3 = await cart(mail("cart-early"), { address: false }); await consent(mail("cart-early")); await backdateCart(ce3, 2 * H)
  await runEmailFlows(container, new Date(), opts)
  check("abandoned cart not sent before 4h", !(await sends(mail("cart-early"))).length)

  // 7. Post-purchase day 25 and win-back day 60 (1 order only).
  const p = mail("d25"); await consent(p)
  const op = await placeOrder(p); await backdateOrder(op, 25 * D + H)
  const w = mail("d60"); await consent(w)
  const ow = await placeOrder(w); await backdateOrder(ow, 60 * D + H)
  const w2 = mail("d60-two-orders"); await consent(w2)
  const ow2 = await placeOrder(w2); await backdateOrder(ow2, 60 * D + H); await placeOrder(w2)
  await runEmailFlows(container, new Date(), opts)
  await runEmailFlows(container, new Date(), opts)
  check("post-purchase day 25 sent once", (await sends(p)).filter((r: any) => r.flow === "post_purchase_d25" && r.status === "sent").length === 1)
  check("win-back day 60 sent (1 order)", (await sends(w)).filter((r: any) => r.flow === "winback_d60" && r.status === "sent").length === 1)
  check("win-back skipped with 2 orders", !(await sends(w2)).some((r: any) => r.flow === "winback_d60"))

  // 8. Welcome via the real newsletter endpoint (popup) and not for checkout opt-ins.
  const n1 = mail("welcome"), n2 = mail("welcome-checkout")
  await store("/store/newsletter", { email: n1, source: "popup" })
  await store("/store/newsletter", { email: n2, source: "checkout" })
  await wait(4000)
  check("welcome sent on subscribe", (await sends(n1)).some((r: any) => r.flow === "welcome" && r.status === "sent"))
  check("welcome not sent for checkout subscribe", !(await sends(n2)).length)

  // 9. Transactional: order confirmation + staff, shipping, refund, password reset.
  const t = mail("transactional")
  const ot = await placeOrder(t)
  await wait(5000)
  check("order confirmation sent", (await sends(t)).some((r: any) => r.key === `order.placed:${ot}` && r.status === "sent"))
  check("staff new-order email sent to info@", (await flows.listEmailSends({ key: `order.placed.staff:${ot}` }))[0]?.status === "sent")
  const { data: [ord] } = await query.graph({ entity: "order", fields: ["id", "items.id", "items.quantity", "payment_collections.payments.id"], filters: { id: ot } })
  const { result: ful } = await createOrderFulfillmentWorkflow(container).run({ input: { order_id: ot, items: (ord as any).items.map((i: any) => ({ id: i.id, quantity: i.quantity })) } as any })
  await createOrderShipmentWorkflow(container).run({ input: { order_id: ot, fulfillment_id: (ful as any).id, items: (ord as any).items.map((i: any) => ({ id: i.id, quantity: i.quantity })), labels: [{ tracking_number: "QF000000000GB", tracking_url: "#", label_url: "#" }] } as any })
  const payId = (ord as any).payment_collections[0].payments[0].id
  await capturePaymentWorkflow(container).run({ input: { payment_id: payId } })
  await refundPaymentWorkflow(container).run({ input: { payment_id: payId, amount: 1 } })
  await fetch(`${API}/auth/customer/emailpass/register`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: t, password: `Flow-${run}-test!` }) })
  await fetch(`${API}/auth/customer/emailpass/reset-password`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identifier: t }) })
  await wait(6000)
  const st = await sends(t)
  check("shipping confirmation sent", st.some((r: any) => r.template === "order.shipment_created" && r.status === "sent"))
  check("refund email sent", st.some((r: any) => r.template === "payment.refunded" && r.status === "sent"))
  check("password reset email sent", st.some((r: any) => r.template === "auth.password_reset" && r.status === "sent"))

  // 10. Zero-total checkout is never emailed.
  const z = mail("zero"); await consent(z)
  const cz = await cart(z)
  await pg("cart_line_item").where({ cart_id: cz }).update({ unit_price: 0, raw_unit_price: { value: "0", precision: 20 }, is_custom_price: true })
  await backdateCart(cz, 25 * MIN)
  await runEmailFlows(container, new Date(), opts)
  check("zero-total checkout not emailed", !(await sends(z)).length)

  const failed = results.filter((r) => !r[1])
  console.log(`\n${results.length - failed.length}/${results.length} checks passed. Run id ${run}; recipients flowtest-${run}-*@example.com`)
  if (failed.length) process.exitCode = 1
}
