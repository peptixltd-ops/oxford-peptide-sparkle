import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { runEmailFlows } from "../lib/email/flows"

/** Abandoned checkout (20m/3h/6h/24h/72h), abandoned cart (4h, 14-day cooldown),
 * post-purchase day 25 and win-back day 60. Sends are persisted in email_send. */
export default async function emailFlowsJob(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const result = await runEmailFlows(container)
  if (Object.keys(result.summary).length) logger.info(`[email-flows] ${JSON.stringify(result)}`)
}

export const config = {
  name: "email-flows",
  schedule: "*/5 * * * *",
}
