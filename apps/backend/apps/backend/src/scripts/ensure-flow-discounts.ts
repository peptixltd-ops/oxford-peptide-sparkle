import { ExecArgs } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { createCampaignsWorkflow, createPromotionsWorkflow } from "@medusajs/medusa/core-flows"

/**
 * Discount codes used by the email flows (values confirmed from the live Shopify
 * Email copy). Idempotent: creates missing codes, reports existing ones, never
 * changes a code that already exists. Codes are non-stackable: the
 * /store/carts/:id/promotions middleware allows one code per cart.
 */
const CODES = [
  { code: "OXFORDWELCOME10", value: 10, perCustomer: true, flow: "Welcome" },
  { code: "SAVED10", value: 10, perCustomer: false, flow: "Abandoned checkout email 4 (24 h), shown as Saved10" },
  { code: "COMEBACK20", value: 20, perCustomer: true, flow: "Abandoned checkout email 5 (72 h), one use per customer" },
  { code: "WELCOMEBACK10", value: 10, perCustomer: false, flow: "Post-purchase day 25" },
  { code: "OXFORD15", value: 15, perCustomer: false, flow: "Win-back day 60" },
]

async function perCustomerCampaign(container: any, code: string) {
  const { result: [campaign] } = await createCampaignsWorkflow(container).run({
    input: { campaignsData: [{ name: `${code} (email flow)`, campaign_identifier: `${code.toLowerCase()}-email-flow`, budget: { type: "use_by_attribute", attribute: "customer_email", limit: 1 } }] } as any,
  })
  return campaign.id as string
}

export default async function ensureFlowDiscounts({ container }: ExecArgs) {
  const promo = container.resolve(Modules.PROMOTION) as any
  for (const c of CODES) {
    const [existing] = await promo.listPromotions({ code: c.code }, { relations: ["application_method", "campaign", "campaign.budget"] })
    if (existing) {
      const am = existing.application_method || {}
      const ok = am.type === "percentage" && Number(am.value) === c.value && am.target_type === "order"
      console.log(`${c.code}: exists (${am.type} ${am.value} ${am.target_type}, ${existing.status})${ok ? "" : "  <-- CHECK: differs from live"}${c.perCustomer && existing.campaign?.budget?.type !== "use_by_attribute" ? "  (no per-customer limit)" : ""}`)
      if (c.perCustomer && !existing.campaign_id) {
        const campaign_id = await perCustomerCampaign(container, c.code)
        await promo.updatePromotions({ id: existing.id, campaign_id })
        console.log(`${c.code}: attached one-use-per-customer budget (${campaign_id})`)
      }
      continue
    }
    let campaign_id: string | undefined
    if (c.perCustomer) campaign_id = await perCustomerCampaign(container, c.code)
    const { result } = await createPromotionsWorkflow(container).run({
      input: { promotionsData: [{
        code: c.code, type: "standard", status: "active", is_automatic: false, campaign_id,
        application_method: { type: "percentage", target_type: "order", allocation: "across", value: c.value, currency_code: "gbp" },
      }] } as any,
    })
    console.log(`${c.code}: created ${result[0].id} (${c.value}% order${c.perCustomer ? ", 1 use per customer email" : ""}) – ${c.flow}`)
  }
}
