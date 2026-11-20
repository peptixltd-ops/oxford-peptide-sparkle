import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { EMAIL_FLOWS_MODULE } from "../modules/email-flows"
import { orderEmailData } from "../lib/email/data"
import { sendOnce } from "../lib/email/send"
import { sendShippedEmail } from "../lib/email/shipping-email"
import { EMAIL_BRAND } from "../lib/email/brand"

/**
 * Safety net: a transactional order email that failed (Resend outage, template
 * error that has since been fixed, ...) is retried every 5 minutes, up to 3
 * attempts in total (enforced by sendOnce). Only failures created after
 * RETRY_FROM are touched, so emails that failed before this job existed are
 * never re-sent automatically.
 */
const RETRY_FROM = new Date(process.env.ORDER_EMAIL_RETRY_FROM || "2026-11-20T11:30:00Z")

export default async function retryFailedOrderEmails(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const flows: any = container.resolve(EMAIL_FLOWS_MODULE)
  const failed = await flows.listEmailSends(
    { status: "failed", template: ["order.placed", "order.placed.staff", "order.shipment_created", "order.shipment_tracking"], created_at: { $gte: RETRY_FROM } },
    { take: 50 },
  )
  for (const row of failed) {
    if (Number(row.metadata?.attempts || 0) >= 3 || !row.ref_id) continue
    try {
      if (row.template === "order.placed" || row.template === "order.placed.staff") {
        const res = await orderEmailData(container, row.ref_id)
        if (!res || res.order.metadata?.notifications_disabled) continue
        const to = row.template === "order.placed" ? res.order.email : EMAIL_BRAND.staffEmail
        if (!to) continue
        const r = await sendOnce(container, { key: row.key, flow: row.flow, template: row.template, email: to, ref_id: row.ref_id, data: res.data })
        logger.info(`[email-retry] ${row.key}: ${r}`)
      } else {
        const fid = String(row.key).split(":")[1]
        if (fid) logger.info(`[email-retry] ${row.key}: ${await sendShippedEmail(container, fid, row.ref_id)}`)
      }
    } catch (e) {
      logger.warn(`[email-retry] ${row.key} error: ${(e as Error).message}`)
    }
  }
}

export const config = { name: "retry-failed-order-emails", schedule: "*/5 * * * *" }
