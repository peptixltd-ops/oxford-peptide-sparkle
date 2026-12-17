import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { syncReferralOrder } from "../lib/referral-program"

export default async function referralPaymentRefunded({ event, container }: SubscriberArgs<{ id: string }>) {
  try {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: "payment",
      fields: ["id", "payment_collection.order.id"],
      filters: { id: event.data.id },
    })
    const orderId = (data?.[0] as { payment_collection?: { order?: { id?: string } } } | undefined)?.payment_collection?.order?.id
    if (orderId) await syncReferralOrder(container, orderId)
  } catch (error) {
    container.resolve(ContainerRegistrationKeys.LOGGER).warn(`[referral] payment.refunded ${event.data.id}: ${(error as Error).message}`)
  }
}

export const config: SubscriberConfig = { event: "payment.refunded" }
