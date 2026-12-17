import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { storefrontUrl } from "../lib/email/brand"
import { sendOnce } from "../lib/email/send"

/** Password reset for customers (storefront) and admin users. Also used for
 * account activation of imported customers (metadata.purpose = "activate"). */
export default async function passwordReset({ event, container }: SubscriberArgs<{ entity_id: string; actor_type: string; token: string; metadata?: Record<string, unknown> }>) {
  const { entity_id: email, actor_type, token, metadata } = event.data
  if (!email || !token) return
  const admin = (process.env.MEDUSA_ADMIN_URL || `${process.env.BACKEND_PUBLIC_URL || ""}/app`).replace(/\/$/, "")
  const url = actor_type === "user"
    ? `${admin}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`
    : `${storefrontUrl()}/account/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`
  const activate = metadata?.purpose === "activate" && actor_type === "customer"
  await sendOnce(container, {
    key: `auth.${activate ? "activate" : "password_reset"}:${actor_type}:${token.slice(-24)}`,
    flow: "transactional",
    template: activate ? "customer.account_invite" : "auth.password_reset",
    email,
    data: activate ? { activate_url: url, first_name: metadata?.first_name } : { reset_url: url, actor_type },
  })
}

export const config: SubscriberConfig = { event: "auth.password_reset" }
