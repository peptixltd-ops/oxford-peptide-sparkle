import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendShippedEmail } from "../lib/email/shipping-email"

/** Admin "Create fulfillment". Event data: { order_id, fulfillment_id, no_notification }. */
export default async function orderFulfillmentCreated({ event, container }: SubscriberArgs<{ order_id: string; fulfillment_id: string; no_notification?: boolean }>) {
  if (event.data.no_notification) return
  await sendShippedEmail(container, event.data.fulfillment_id, event.data.order_id)
}

export const config: SubscriberConfig = { event: "order.fulfillment_created" }
