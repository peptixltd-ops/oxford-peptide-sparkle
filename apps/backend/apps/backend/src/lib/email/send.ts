import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { EMAIL_FLOWS_MODULE } from "../../modules/email-flows"
import { NEWSLETTER_MODULE } from "../../modules/newsletter"
import { isCheckoutReminderTemplate, isMarketingTemplate } from "./templates"

type Svc = any
const norm = (e: string) => String(e || "").trim().toLowerCase()

/**
 * Marketing consent: not suppressed, not unsubscribed in the imported Shopify
 * state, and either a newsletter subscriber or a customer whose imported
 * Shopify email_marketing_state is SUBSCRIBED (or accepts_marketing=true).
 */
/**
 * Honour opt-outs only (email_suppression + imported Shopify UNSUBSCRIBED).
 * Does not require a newsletter signup and never writes email_marketing_state.
 */
export async function isUnsubscribed(container: MedusaContainer, email: string) {
  const e = norm(email)
  if (!e) return { ok: false, reason: "no_email" }
  const flows: Svc = container.resolve(EMAIL_FLOWS_MODULE)
  const [sup] = await flows.listEmailSuppressions({ email: e }, { take: 1 })
  if (sup) return { ok: false, reason: `suppressed:${sup.reason}` }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: customers } = await query.graph({ entity: "customer", fields: ["id", "metadata"], filters: { email: e } })
  const states = customers.map((c: any) => String(c.metadata?.email_marketing_state || "").toUpperCase())
  if (states.some((s) => s === "UNSUBSCRIBED")) return { ok: false, reason: "shopify_unsubscribed" }
  return { ok: true, reason: "not_unsubscribed" }
}

export async function hasMarketingConsent(container: MedusaContainer, email: string) {
  const unsub = await isUnsubscribed(container, email)
  if (!unsub.ok) return unsub
  const e = norm(email)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: customers } = await query.graph({ entity: "customer", fields: ["id", "metadata"], filters: { email: e } })
  if (customers.some((c: any) => String(c.metadata?.email_marketing_state || "").toUpperCase() === "SUBSCRIBED" || c.metadata?.accepts_marketing === true)) {
    return { ok: true, reason: "customer_subscribed" }
  }
  const newsletter: Svc = container.resolve(NEWSLETTER_MODULE)
  const subs = await newsletter.listSubscribers({ email: e }, { take: 1 })
  // A subscriber row is consent only when they ticked email offers. Rows from
  // before that checkbox were backfilled to email_consent = true.
  if (subs.length && subs[0].email_consent === true) return { ok: true, reason: "newsletter_subscriber" }
  return { ok: false, reason: "no_consent" }
}

export type TrackedSend = {
  key: string
  flow: string
  template: string
  email: string
  ref_id?: string
  data: Record<string, unknown>
  /** Honour opt-outs only; do not require a prior marketing opt-in. */
  optOutOnly?: boolean
}

/**
 * Send once. The email_send row (unique key) is inserted before delivery, so a
 * second run, a retry or a parallel worker cannot send the same step twice.
 * Failed sends stay 'failed' and are retried up to 3 times on later runs.
 */
export async function sendOnce(container: MedusaContainer, s: TrackedSend): Promise<"sent" | "skipped" | "duplicate" | "failed"> {
  const flows: Svc = container.resolve(EMAIL_FLOWS_MODULE)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const email = norm(s.email)
  const [existing] = await flows.listEmailSends({ key: s.key }, { take: 1 })
  if (existing && existing.status !== "failed") return "duplicate"
  const attempts = Number(existing?.metadata?.attempts || 0)
  if (existing && attempts >= 3) return "duplicate"

  // Abandoned-checkout reminders: anyone who entered an email at checkout, unless they unsubscribed.
  // Other marketing still needs an explicit opt-in, unless the caller set optOutOnly
  // (used only for the user-approved BFCM buyer-union send).
  const gate = s.optOutOnly || isCheckoutReminderTemplate(s.template)
    ? await isUnsubscribed(container, email)
    : isMarketingTemplate(s.template)
      ? await hasMarketingConsent(container, email)
      : { ok: true, reason: "transactional" }
  if (!gate.ok) {
    if (!existing) {
      await flows.createEmailSends({ key: s.key, flow: s.flow, template: s.template, email, ref_id: s.ref_id ?? null, status: "skipped", reason: gate.reason })
    }
    return "skipped"
  }

  let row = existing
  try {
    row = existing
      ? await flows.updateEmailSends({ id: existing.id, status: "pending" })
      : await flows.createEmailSends({ key: s.key, flow: s.flow, template: s.template, email, ref_id: s.ref_id ?? null, status: "pending" })
  } catch {
    return "duplicate" // unique key already claimed by another run
  }
  try {
    const notification: Svc = container.resolve(Modules.NOTIFICATION)
    await notification.createNotifications({ to: email, channel: "email", template: s.template, data: { ...s.data, _key: s.key }, idempotency_key: attempts ? `${s.key}#retry${attempts}` : s.key })
    await flows.updateEmailSends({ id: row.id, status: "sent", sent_at: new Date(), reason: null })
    return "sent"
  } catch (e) {
    logger.warn(`[email] ${s.key} failed: ${(e as Error).message}`)
    await flows.updateEmailSends({ id: row.id, status: "failed", reason: (e as Error).message.slice(0, 500), metadata: { attempts: attempts + 1 } })
    return "failed"
  }
}
