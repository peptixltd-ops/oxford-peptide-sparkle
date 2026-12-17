import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { issueDueReferralRewards } from "../lib/referral-program"

/** Issues £5 referrer rewards 14 days after a friend's paid order, unless it was cancelled or refunded. */
export default async function referralRewardsJob(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  try {
    await issueDueReferralRewards(container)
  } catch (error) {
    logger.warn(`[referral] reward job ${(error as Error).message}`)
  }
}

export const config = {
  name: "referral-rewards",
  schedule: "15 * * * *",
}
