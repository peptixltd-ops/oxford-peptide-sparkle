import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MINTSOFT_MODULE } from "../modules/mintsoft"
import type MintsoftModuleService from "../modules/mintsoft/service"
import { pushOrderToMintsoft, recentOrders } from "../lib/mintsoft/sync"

/**
 * Every 10 minutes: send any order that should be in Mintsoft but isn't – orders that were
 * waiting on payment, or that failed earlier because of a network blip.
 * Orders with a permanent problem (status "error", e.g. missing SKU) are left alone until
 * someone fixes them and clicks "Send to Mintsoft" on the order page.
 *
 * Only orders created on/after MINTSOFT_START_DATE are considered, so switching this on
 * never pushes your historic orders to the 3PL.
 */
export default async function mintsoftPushPending(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const mintsoft = container.resolve<MintsoftModuleService>(MINTSOFT_MODULE)
  if (!mintsoft.isConfigured) return

  const start = mintsoft.config.startDate ? new Date(mintsoft.config.startDate) : undefined
  if (!start || Number.isNaN(start.getTime())) {
    logger.warn("[mintsoft] MINTSOFT_START_DATE not set – skipping pending-order catch-up")
    return
  }

  const orders = await recentOrders(container, Math.min(mintsoft.config.lookbackDays, 14))
  const candidates = orders.filter(
    (o: any) =>
      new Date(o.created_at) >= start &&
      !o.metadata?.mintsoft_order_id &&
      o.metadata?.mintsoft_status !== "error" &&
      !["canceled", "draft", "archived", "completed"].includes(o.status)
  )

  let sent = 0
  for (const o of candidates) {
    const res = await pushOrderToMintsoft(container, o.id)
    if (res.ok) sent++
  }
  if (sent) logger.info(`[mintsoft] catch-up sent ${sent} order(s)`)
}

export const config = {
  name: "mintsoft-push-pending",
  schedule: "*/10 * * * *",
}
