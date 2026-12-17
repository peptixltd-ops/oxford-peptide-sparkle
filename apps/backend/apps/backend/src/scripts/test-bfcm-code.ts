import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createCampaignsWorkflow, createPromotionsWorkflow, deletePromotionsWorkflow, deleteCampaignsWorkflow } from "@medusajs/medusa/core-flows"
import { BFCM_CAMPAIGN, BFCM_PREFIX } from "../lib/bfcm-codes"

/**
 * Temporary checkout test for the email-match rule. Uses @example.com only.
 * Creates a short-lived test promotion that is valid now, then deletes it.
 *   npx medusa exec ./src/scripts/test-bfcm-code.ts
 */
const API = process.env.TEST_BACKEND_URL || "http://127.0.0.1:9000"
const MATCH = "bfcm-match@example.com"
const OTHER = "bfcm-other@example.com"

export default async function testBfcmCode({ container }: ExecArgs) {
  const promo = container.resolve(Modules.PROMOTION) as any
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION) as any
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ token: pk }] = (await pg("api_key").where({ type: "publishable" }).whereNull("revoked_at").select("token")) as any[]

  const code = `${BFCM_PREFIX}TEST1`
  const existing = await promo.listPromotions({ code }, { take: 1 })
  if (existing[0]) {
    await deletePromotionsWorkflow(container).run({ input: { ids: [existing[0].id] } }).catch(() => {})
  }

  const ident = `${BFCM_CAMPAIGN}-checkout-test`
  const [oldCamp] = await promo.listCampaigns({ campaign_identifier: ident }, { take: 1 }).catch(() => [null])
  let campaign_id = oldCamp?.id as string | undefined
  if (!campaign_id) {
    const { result } = await createCampaignsWorkflow(container).run({
      input: {
        campaignsData: [{
          name: "BFCM checkout test (delete me)",
          campaign_identifier: ident,
          starts_at: new Date(Date.now() - 60_000),
          ends_at: new Date(Date.now() + 60 * 60_000),
          budget: { type: "usage", limit: 20 },
        }],
      } as any,
    })
    campaign_id = result[0].id
  }

  const { result } = await createPromotionsWorkflow(container).run({
    input: {
      promotionsData: [{
        code,
        type: "standard",
        status: "active",
        is_automatic: false,
        limit: 5,
        campaign_id,
        metadata: { email: MATCH, campaign: BFCM_CAMPAIGN },
        application_method: { type: "percentage", target_type: "order", allocation: "across", value: 30, currency_code: "gbp" },
      }],
    } as any,
  })
  const promoId = result[0].id as string

  const store = async (path: string, body?: unknown, method = body ? "POST" : "GET") => {
    const r = await fetch(`${API}${path}`, {
      method,
      headers: { "content-type": "application/json", "x-publishable-api-key": pk },
      body: body ? JSON.stringify(body) : undefined,
    })
    const j: any = await r.json().catch(() => ({}))
    return { status: r.status, ok: r.ok, body: j }
  }

  const { data: [region] } = await query.graph({ entity: "region", fields: ["id"] })
  const { data: variants } = await query.graph({ entity: "product_variant", fields: ["id", "title", "product.handle"], filters: { title: "10mg" } })
  const variant = (variants as any[]).find((v: any) => v.product?.handle === "retatrutide") || variants[0]

  async function makeCart(email: string) {
    const created = await store("/store/carts", { region_id: region.id, email })
    if (!created.ok) throw new Error(`create cart ${created.status}`)
    const id = created.body.cart.id as string
    const item = await store(`/store/carts/${id}/line-items`, { variant_id: variant.id, quantity: 1 })
    if (!item.ok) throw new Error(`line item ${item.status}`)
    return id
  }

  const results: string[] = []
  try {
    const matchCart = await makeCart(MATCH)
    const ok = await store(`/store/carts/${matchCart}/promotions`, { promo_codes: [code] })
    const applied = (ok.body?.cart?.promotions || []).some((p: any) => String(p.code).toUpperCase() === code)
    const discounted = Number(ok.body?.cart?.discount_total || 0) > 0
    const passMatch = ok.ok && applied && discounted
    results.push(passMatch ? "PASS match: code applied for the bound email" : `FAIL match: status=${ok.status} applied=${applied} discounted=${discounted}`)

    const otherCart = await makeCart(OTHER)
    const bad = await store(`/store/carts/${otherCart}/promotions`, { promo_codes: [code] })
    const otherApplied = (bad.body?.cart?.promotions || []).some((p: any) => String(p.code).toUpperCase() === code)
    const passReject = !bad.ok && bad.status === 400 && !otherApplied
    results.push(passReject ? "PASS reject: code refused for a different email" : `FAIL reject: status=${bad.status} applied=${otherApplied} msg=${bad.body?.message || ""}`)

    // no-email apply should be allowed (discount links); complete should then fail
    const bare = await store("/store/carts", { region_id: region.id })
    const bareId = bare.body.cart.id as string
    await store(`/store/carts/${bareId}/line-items`, { variant_id: variant.id, quantity: 1 })
    const pending = await store(`/store/carts/${bareId}/promotions`, { promo_codes: [code] })
    const pendingApplied = (pending.body?.cart?.promotions || []).some((p: any) => String(p.code).toUpperCase() === code)
    results.push(pending.ok && pendingApplied ? "PASS pending: code can sit on a cart before email" : `FAIL pending: status=${pending.status}`)
    const afterWrong = await store(`/store/carts/${bareId}`, { email: OTHER })
    results.push(!afterWrong.ok && afterWrong.status === 400
      ? "PASS update: wrong email rejected on a cart that already has the code"
      : `FAIL update: status=${afterWrong.status}`)
  } finally {
    await deletePromotionsWorkflow(container).run({ input: { ids: [promoId] } }).catch((e) => console.log("cleanup promo", (e as Error).message))
    if (campaign_id) {
      await deleteCampaignsWorkflow(container).run({ input: { ids: [campaign_id] } }).catch(() => {})
    }
    // Remove leftover test carts / guest customers for the two example.com addresses (no PII log)
    try {
      await pg("cart").whereIn("email", [MATCH, OTHER]).del()
    } catch {}
  }

  for (const line of results) console.log(line)
  if (results.some((l) => l.startsWith("FAIL"))) throw new Error("bfcm checkout test failed")
}
