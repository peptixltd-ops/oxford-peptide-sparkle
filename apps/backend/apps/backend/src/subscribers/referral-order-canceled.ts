import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { syncReferralOrder } from "../lib/referral-program"

export default async function referralOrderCanceled({ event, container }: SubscriberArgs<{ id: string }>) {
  try {
    await syncReferralOrder(container, event.data.id)
  } catch (error) {
    container.resolve(ContainerRegistrationKeys.LOGGER).warn(`[referral] order.canceled ${event.data.id}: ${(error as Error).message}`)
  }
}

export const config: SubscriberConfig = { event: "order.canceled" }
