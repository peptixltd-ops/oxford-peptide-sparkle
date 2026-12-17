import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { notifyPostPurchaseReferral, syncReferralOrder } from "../lib/referral-program"

export default async function referralOrderPlaced({ event, container }: SubscriberArgs<{ id: string }>) {
  try {
    await syncReferralOrder(container, event.data.id)
    await notifyPostPurchaseReferral(container, event.data.id)
  } catch (error) {
    container.resolve(ContainerRegistrationKeys.LOGGER).warn(`[referral] order.placed ${event.data.id}: ${(error as Error).message}`)
  }
}

export const config: SubscriberConfig = { event: "order.placed" }
