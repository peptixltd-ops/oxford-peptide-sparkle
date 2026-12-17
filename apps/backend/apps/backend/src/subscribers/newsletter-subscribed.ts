import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { formatLondonDate } from "../lib/credit-codes"
import { sendOnce } from "../lib/email/send"

/** Welcome email with the subscriber's £5 code. Checkout opt-ins do not get this email. */
export default async function newsletterSubscribed({ event, container }: SubscriberArgs<{ email: string; source?: string; code?: string; terms?: string; expires_at?: string | null }>) {
  const { email, source, code, terms, expires_at } = event.data
  if (!email || source === "checkout" || !code) return
  await sendOnce(container, {
    key: `welcome:${email.toLowerCase()}`, flow: "welcome", template: "marketing.welcome", email,
    data: { code, source, terms, expires_at: expires_at ? formatLondonDate(new Date(expires_at)) : undefined },
  })
}

export const config: SubscriberConfig = { event: "newsletter.subscribed" }
