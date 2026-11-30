import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { assignOrderNumber } from "../lib/order-number"
import { orderEmailData } from "../lib/email/data"
import { sendOnce } from "../lib/email/send"
import { EMAIL_BRAND } from "../lib/email/brand"
import { fillCustomerNameFromOrder } from "../lib/customer-names"

export default async function orderPlacedHandler({ event, container }: SubscriberArgs<{ id: string }>) {
  // Allocate the #PP number before anything (emails included) uses the order.
  const order_number = await assignOrderNumber(container, event.data.id)
  // Guest checkouts have nameless customers (admin list would show the email): name them from the address.
  await fillCustomerNameFromOrder(container, event.data.id).catch((e) => console.warn(`[customer-names] ${(e as Error).message}`))
  const res = await orderEmailData(container, event.data.id)
  if (!res || res.order.metadata?.notifications_disabled) return
  const data = { ...res.data, order_number: order_number || res.data.order_number }
  if (res.order.email) {
    await sendOnce(container, { key: `order.placed:${res.order.id}`, flow: "transactional", template: "order.placed", email: res.order.email, ref_id: res.order.id, data })
  }
  await sendOnce(container, { key: `order.placed.staff:${res.order.id}`, flow: "staff", template: "order.placed.staff", email: EMAIL_BRAND.staffEmail, ref_id: res.order.id, data })
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
