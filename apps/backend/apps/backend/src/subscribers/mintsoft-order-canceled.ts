import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MINTSOFT_MODULE } from "../modules/mintsoft"
import type MintsoftModuleService from "../modules/mintsoft/service"
import { getOrder, setMeta } from "../lib/mintsoft/sync"

/**
 * Order cancelled in Medusa → try to cancel it in Mintsoft too. If the 3PL has already
 * picked/despatched it Mintsoft will refuse; that's logged and flagged on the order.
 */
export default async function mintsoftOrderCanceled({ event, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const mintsoft = container.resolve<MintsoftModuleService>(MINTSOFT_MODULE)

  const order = await getOrder(container, event.data.id)
  const msId = order?.metadata?.mintsoft_order_id
  if (!order || !msId || order.metadata?.mintsoft_status === "despatched") return

  try {
    await mintsoft.client.cancelOrder(msId)
    await setMeta(container, order, { mintsoft_status: "cancelled", mintsoft_error: null })
    logger.info(`[mintsoft] cancelled Mintsoft order #${msId} (Medusa #${order.display_id})`)
  } catch (e: any) {
    await setMeta(container, order, { mintsoft_error: `Cancel in Mintsoft failed – contact the 3PL: ${e.message}` })
    logger.error(`[mintsoft] could not cancel Mintsoft order #${msId}: ${e.message} – CONTACT THE 3PL`)
  }
}

export const config: SubscriberConfig = {
  event: "order.canceled",
}
