import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { pushOrderToMintsoft } from "../lib/mintsoft/sync"

/** When a payment is captured, send its order to Mintsoft if it was waiting on payment. */
export default async function mintsoftPaymentCaptured({ event, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  try {
    const { data } = await query.graph({
      entity: "payment",
      fields: ["id", "payment_collection.order.id"],
      filters: { id: event.data.id },
    })
    const orderId = (data[0] as any)?.payment_collection?.order?.id
    if (!orderId) return
    await pushOrderToMintsoft(container, orderId)
  } catch (e: any) {
    // Not fatal – the mintsoft-push-pending job retries every 10 minutes
    logger.warn(`[mintsoft] payment.captured handler: ${e.message}`)
  }
}

export const config: SubscriberConfig = {
  event: "payment.captured",
}
