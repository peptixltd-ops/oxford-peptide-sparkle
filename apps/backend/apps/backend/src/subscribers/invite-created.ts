import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { sendOnce } from "../lib/email/send"

/** Admin user invite. */
export default async function inviteCreated({ event, container }: SubscriberArgs<{ id: string }>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "invite", fields: ["id", "email", "token"], filters: { id: event.data.id } })
  const inv: any = data[0]
  if (!inv?.email) return
  const admin = (process.env.MEDUSA_ADMIN_URL || `${process.env.BACKEND_PUBLIC_URL || ""}/app`).replace(/\/$/, "")
  await sendOnce(container, {
    key: `user.invite:${inv.id}`, flow: "transactional", template: "user.invite", email: inv.email,
    data: { invite_url: `${admin}/invite?token=${encodeURIComponent(inv.token)}` },
  })
}

export const config: SubscriberConfig = { event: ["invite.created", "invite.resent"] }
