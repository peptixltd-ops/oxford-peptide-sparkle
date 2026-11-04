import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { assignOrderNumber } from "../lib/order-number"

export default async function orderPlacedHandler({ event, container }: SubscriberArgs<{ id: string }>) {
  // Allocate the #PP number before anything (emails included) uses the order.
  const order_number = await assignOrderNumber(container, event.data.id)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const notification = container.resolve(Modules.NOTIFICATION)
  const { data } = await query.graph({
    entity: "order",
    fields: ["id", "email", "display_id", "total", "metadata"],
    filters: { id: event.data.id },
  })
  const order = data[0]
  if (!order?.email || order.metadata?.notifications_disabled) return
  await notification.createNotifications({
    to: order.email,
    channel: "email",
    template: "order.placed",
    data: { order_id: order.id, order_number, display_id: order.display_id, total: order.total },
  })
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
