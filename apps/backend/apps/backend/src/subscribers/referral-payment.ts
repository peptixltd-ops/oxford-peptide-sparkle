import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { notifyPostPurchaseReferral, syncReferralOrder } from "../lib/referral-program"

async function orderIdForPayment(container: SubscriberArgs<{ id: string }>["container"], paymentId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "payment",
    fields: ["id", "payment_collection.order.id"],
    filters: { id: paymentId },
  })
  return (data?.[0] as { payment_collection?: { order?: { id?: string } } } | undefined)?.payment_collection?.order?.id
}

export default async function referralPaymentCaptured({ event, container }: SubscriberArgs<{ id: string }>) {
  try {
    const orderId = await orderIdForPayment(container, event.data.id)
    if (orderId) {
      await syncReferralOrder(container, orderId)
      await notifyPostPurchaseReferral(container, orderId)
    }
  } catch (error) {
    container.resolve(ContainerRegistrationKeys.LOGGER).warn(`[referral] payment.captured ${event.data.id}: ${(error as Error).message}`)
  }
}

export const config: SubscriberConfig = { event: "payment.captured" }
