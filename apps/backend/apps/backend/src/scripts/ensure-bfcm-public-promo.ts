import { ExecArgs } from "@medusajs/framework/types"
import { Modules, ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createCampaignsWorkflow, createPromotionsWorkflow } from "@medusajs/medusa/core-flows"
import { PUBLIC_BF_PROMO_CODE, PUBLIC_BF_PROMO_ENDS_AT, PUBLIC_BF_PROMO_PERCENT } from "../lib/bfcm-public-promo"

/**
 * Idempotent: creates the public BLACKFRIDAY30 30% promotion if missing.
 * is_automatic is false; the feature flag decides when it is actually applied,
 * so this can sit in the database before go-live without charging customers
 * a different price. Campaign ends 1 Dec 2026 00:01 UK.
 *
 *   npx medusa exec ./src/scripts/ensure-bfcm-public-promo.ts
 */
const CAMPAIGN = "bfcm-2026-public"
const STARTS = new Date("2026-11-27T00:00:00+00:00")
const ENDS = new Date(PUBLIC_BF_PROMO_ENDS_AT)

export default async function ensureBfcmPublicPromo({ container }: ExecArgs) {
  const promo = container.resolve(Modules.PROMOTION) as any
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION) as any
  const [existing] = await promo.listPromotions({ code: PUBLIC_BF_PROMO_CODE }, { take: 1, relations: ["application_method", "campaign"] })
  if (existing) {
    const am = existing.application_method || {}
    console.log(`${PUBLIC_BF_PROMO_CODE}: exists id=${existing.id} status=${existing.status} automatic=${existing.is_automatic} ${am.type} ${am.value} ${am.target_type}`)
    return
  }
  let campaign_id: string | undefined
  const found = await pg("promotion_campaign").where({ campaign_identifier: CAMPAIGN }).whereNull("deleted_at").select("id").first()
  if (found?.id) {
    campaign_id = found.id
  } else {
    const { result } = await createCampaignsWorkflow(container).run({
      input: {
        campaignsData: [{
          name: "Black Friday 2026 public",
          campaign_identifier: CAMPAIGN,
          starts_at: STARTS,
          ends_at: ENDS,
          budget: { type: "usage", limit: 100000 },
        }],
      } as any,
    })
    campaign_id = result[0].id
  }
  const { result } = await createPromotionsWorkflow(container).run({
    input: {
      promotionsData: [{
        code: PUBLIC_BF_PROMO_CODE,
        type: "standard",
        status: "active",
        is_automatic: false,
        campaign_id,
        metadata: { campaign: CAMPAIGN, public: true },
        application_method: {
          type: "percentage",
          target_type: "order",
          allocation: "across",
          value: PUBLIC_BF_PROMO_PERCENT,
          currency_code: "gbp",
        },
      }],
    } as any,
  })
  console.log(`${PUBLIC_BF_PROMO_CODE}: created ${result[0].id} campaign ${campaign_id} ends ${PUBLIC_BF_PROMO_ENDS_AT}`)
}
