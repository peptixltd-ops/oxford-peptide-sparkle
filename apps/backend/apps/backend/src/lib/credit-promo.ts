import { Modules } from "@medusajs/framework/utils"
import { createCampaignsWorkflow, createPromotionsWorkflow } from "@medusajs/medusa/core-flows"
import { creditAmount, mintCreditCode, type CreditKind } from "./credit-codes"

type Container = { resolve: (key: string) => any }

/**
 * One Medusa promotion per code: a fixed amount off the order, one use, expiring with its campaign.
 * Fixed values are major units, the same unit as this store's GBP prices.
 */
export async function createFixedCreditPromotion(container: Container, input: {
  code: string
  email: string
  kind: CreditKind
  startsAt: Date
  endsAt: Date
}): Promise<string> {
  const promo = container.resolve(Modules.PROMOTION)
  const [existing] = await promo.listPromotions({ code: input.code }, { take: 1 })
  if (existing?.id) return existing.id as string

  const { result: campaigns } = await createCampaignsWorkflow(container as any).run({
    input: {
      campaignsData: [{
        name: `Oxford Research Peptides ${creditAmount(input.kind)} GBP ${input.kind} ${input.code}`,
        campaign_identifier: input.code.toLowerCase(),
        starts_at: input.startsAt,
        ends_at: input.endsAt,
        budget: { type: "usage", limit: 1 },
      }],
    } as any,
  })
  const { result } = await createPromotionsWorkflow(container as any).run({
    input: {
      promotionsData: [{
        code: input.code,
        type: "standard",
        status: "active",
        is_automatic: false,
        limit: 1,
        campaign_id: campaigns[0].id,
        metadata: { programme: "orp-credit", kind: input.kind, email: input.email },
        application_method: {
          type: "fixed",
          target_type: "order",
          allocation: "across",
          value: creditAmount(input.kind),
          currency_code: "gbp",
        },
      }],
    } as any,
  })
  return result[0].id as string
}

export async function mintUniqueCreditCode(container: Container, isFree: (code: string) => Promise<boolean>): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = mintCreditCode()
    if (!(await isFree(code))) continue
    const promo = container.resolve(Modules.PROMOTION)
    const [existing] = await promo.listPromotions({ code }, { take: 1 })
    if (!existing) return code
  }
  throw new Error("Could not mint a unique credit code.")
}
