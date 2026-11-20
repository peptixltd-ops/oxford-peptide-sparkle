import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { EMAIL_FLOWS_MODULE } from "../../modules/email-flows"
import { orderEmailData } from "./data"
import { sendOnce } from "./send"

const trackingUrl = (n: string) => `https://www.royalmail.com/track-your-item#/tracking-results/${encodeURIComponent(n)}`

/**
 * Customer shipping emails. Triggered from BOTH `order.fulfillment_created`
 * (admin "Create fulfillment") and `shipment.created` (admin "Mark as shipped"),
 * so the customer is told however the team works. One "on the way" email per
 * fulfillment (shared key); if tracking is only added later at "Mark as shipped",
 * one follow-up "Your tracking number" email is sent.
 */
export async function sendShippedEmail(container: MedusaContainer, fulfillmentId: string, hintOrderId?: string): Promise<string> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "fulfillment",
    fields: ["id", "canceled_at", "labels.tracking_number", "labels.tracking_url", "order.id"],
    filters: { id: fulfillmentId },
  })
  const f: any = data[0]
  if (!f || f.canceled_at) return "no_fulfillment"
  const orderId = hintOrderId || f.order?.id
  if (!orderId) return "no_order"
  const res = await orderEmailData(container, orderId)
  if (!res?.order.email || res.order.metadata?.notifications_disabled) return "no_email_or_disabled"
  const tracking = (f.labels || [])
    .filter((l: any) => l.tracking_number)
    .map((l: any) => ({ number: l.tracking_number, url: l.tracking_url && l.tracking_url !== "#" ? l.tracking_url : trackingUrl(l.tracking_number) }))
  const key = `order.shipment_created:${f.id}`
  const flows: any = container.resolve(EMAIL_FLOWS_MODULE)
  const [existing] = await flows.listEmailSends({ key }, { take: 1 })
  if (existing && existing.status !== "failed") {
    // Already told the customer. Only follow up if tracking has appeared since.
    if (tracking.length && !existing.metadata?.has_tracking) {
      const r = await sendOnce(container, {
        key: `order.shipment_tracking:${f.id}`, flow: "transactional", template: "order.shipment_tracking", email: res.order.email, ref_id: orderId,
        data: { ...res.data, tracking },
      })
      return `tracking_update:${r}`
    }
    return "duplicate"
  }
  const r = await sendOnce(container, {
    key, flow: "transactional", template: "order.shipment_created", email: res.order.email, ref_id: orderId,
    data: { ...res.data, tracking },
  })
  if (r === "sent") {
    const [row] = await flows.listEmailSends({ key }, { take: 1 })
    if (row) await flows.updateEmailSends({ id: row.id, metadata: { ...(row.metadata || {}), has_tracking: tracking.length > 0 } })
  }
  return r
}
