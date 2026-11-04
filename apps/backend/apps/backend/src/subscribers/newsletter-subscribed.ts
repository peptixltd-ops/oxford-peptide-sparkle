import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendOnce } from "../lib/email/send"

/** Welcome email. Shopify condition copied: skip subscriptions made at checkout. */
export default async function newsletterSubscribed({ event, container }: SubscriberArgs<{ email: string; source?: string; code?: string }>) {
  const { email, source, code } = event.data
  if (!email || source === "checkout") return
  await sendOnce(container, {
    key: `welcome:${email.toLowerCase()}`, flow: "welcome", template: "marketing.welcome", email,
    data: { code: code || "OXFORDWELCOME10", source },
  })
}

export const config: SubscriberConfig = { event: "newsletter.subscribed" }
