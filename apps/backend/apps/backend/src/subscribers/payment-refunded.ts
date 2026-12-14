import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { orderEmailData } from "../lib/email/data"
import { sendOnce } from "../lib/email/send"

/** Refund notification. Event data: { id: payment id }. */
export default async function paymentRefunded({ event, container }: SubscriberArgs<{ id: string }>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "payment",
    fields: ["id", "currency_code", "refunds.id", "refunds.amount", "refunds.created_at", "payment_collection.order.id"],
    filters: { id: event.data.id },
  })
  const pay: any = data[0]
  const orderId = pay?.payment_collection?.order?.id
  const refund = [...(pay?.refunds || [])].sort((a: any, b: any) => +new Date(b.created_at) - +new Date(a.created_at))[0]
  if (!orderId || !refund) return
  const res = await orderEmailData(container, orderId)
  if (!res?.order.email || res.order.metadata?.notifications_disabled) return
  await sendOnce(container, {
    key: `payment.refunded:${refund.id}`, flow: "transactional", template: "payment.refunded", email: res.order.email, ref_id: orderId,
    data: { ...res.data, amount: Number(refund.amount), currency: pay.currency_code || res.data.currency },
  })
}

export const config: SubscriberConfig = { event: "payment.refunded" }
