import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { Modules } from "@medusajs/framework/utils"
import { isRestrictedAdminEmail } from "../lib/restricted-admin"

/**
 * When a delivery-department email accepts an invite (or is otherwise created),
 * stamp metadata.role = "fulfilment" so the restriction also keys off the role,
 * not only the email allowlist.
 */
export default async function assignFulfilmentRole({ event, container }: SubscriberArgs<{ id: string }>) {
  const id = event.data?.id
  if (!id) return
  const user = container.resolve(Modules.USER) as any
  const [u] = await user.listUsers({ id }, { take: 1 })
  if (!u || !isRestrictedAdminEmail(u.email)) return
  if (String(u.metadata?.role || "").toLowerCase() === "fulfilment") return
  await user.updateUsers({ id: u.id, metadata: { ...(u.metadata || {}), role: "fulfilment" } })
}

export const config: SubscriberConfig = { event: "user.created" }
