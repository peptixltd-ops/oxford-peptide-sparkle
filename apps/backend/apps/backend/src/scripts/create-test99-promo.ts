import { ExecArgs } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { createPromotionsWorkflow, createCampaignsWorkflow } from "@medusajs/medusa/core-flows"

/** Staging only: TEST99 = 99% off the order (items), max 5 uses via a usage-budget campaign. Idempotent. */
export default async function ({ container }: ExecArgs) {
  const promo = container.resolve(Modules.PROMOTION)
  const existing = await promo.listPromotions({ code: "TEST99" })
  if (existing.length) { console.log("TEST99 exists", existing[0].id); return }
  const { result: [campaign] } = await createCampaignsWorkflow(container).run({ input: { campaignsData: [{
    name: "TEST99 staging", campaign_identifier: "TEST99-STAGING", budget: { type: "usage", limit: 5 },
  }] } as any })
  const { result } = await createPromotionsWorkflow(container).run({ input: { promotionsData: [{
    code: "TEST99", type: "standard", status: "active", is_automatic: false, campaign_id: campaign.id,
    application_method: { type: "percentage", target_type: "order", allocation: "across", value: 99, currency_code: "gbp" },
  }] } as any })
  console.log("created", result[0].id, "campaign", campaign.id)
}
