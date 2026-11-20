import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendShippedEmail } from "../lib/email/shipping-email"

/** Admin "Mark as shipped". Event data: { id: fulfillment id, no_notification }. */
export default async function shipmentCreated({ event, container }: SubscriberArgs<{ id: string; no_notification?: boolean }>) {
  if (event.data.no_notification) return
  await sendShippedEmail(container, event.data.id)
}

export const config: SubscriberConfig = { event: "shipment.created" }
