import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { orderEmailData } from "../lib/email/data"
import { sendOnce } from "../lib/email/send"

const trackingUrl = (n: string) => `https://www.royalmail.com/track-your-item#/tracking-results/${encodeURIComponent(n)}`

/** Shipping confirmation. Event data: { id: fulfillment id, no_notification }. */
export default async function shipmentCreated({ event, container }: SubscriberArgs<{ id: string; no_notification?: boolean }>) {
  if (event.data.no_notification) return
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "fulfillment",
    fields: ["id", "labels.tracking_number", "labels.tracking_url", "order.id"],
    filters: { id: event.data.id },
  })
  const f: any = data[0]
  const orderId = f?.order?.id
  if (!orderId) return
  const res = await orderEmailData(container, orderId)
  if (!res?.order.email || res.order.metadata?.notifications_disabled) return
  const tracking = (f.labels || [])
    .filter((l: any) => l.tracking_number)
    .map((l: any) => ({ number: l.tracking_number, url: l.tracking_url && l.tracking_url !== "#" ? l.tracking_url : trackingUrl(l.tracking_number) }))
  await sendOnce(container, {
    key: `order.shipment_created:${f.id}`, flow: "transactional", template: "order.shipment_created", email: res.order.email, ref_id: orderId,
    data: { ...res.data, tracking },
  })
}

export const config: SubscriberConfig = { event: "shipment.created" }
