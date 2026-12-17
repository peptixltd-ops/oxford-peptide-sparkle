import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MINTSOFT_MODULE } from "../modules/mintsoft"
import type MintsoftModuleService from "../modules/mintsoft/service"
import { recentOrders, syncOrderStatus } from "../lib/mintsoft/sync"

/**
 * Every 2 minutes: for each order sitting in Mintsoft that we haven't marked shipped,
 * ask Mintsoft for its status. Despatched → fulfil + ship in Medusa with tracking (which
 * triggers your shipping-confirmation email if you have a notification provider).
 * Works with or without webhooks – with webhooks on, this is just the safety net.
 */
let running = false
export default async function mintsoftSyncDespatches(container: MedusaContainer) {
  if (running) return // previous run still going – never overlap
  running = true
  try {
    await run(container)
  } finally {
    running = false
  }
}

async function run(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const mintsoft = container.resolve<MintsoftModuleService>(MINTSOFT_MODULE)
  if (!mintsoft.isConfigured) return

  const orders = await recentOrders(container, mintsoft.config.lookbackDays)
  const open = orders.filter(
    (o: any) => o.metadata?.mintsoft_order_id && o.metadata?.mintsoft_status === "sent" && o.status !== "canceled"
  )

  let shipped = 0
  for (const o of open) {
    try {
      const { state } = await syncOrderStatus(container, o.id)
      if (state === "despatched") shipped++
    } catch (e: any) {
      logger.error(`[mintsoft] despatch sync failed for order ${o.display_id}: ${e.message}`)
    }
  }
  if (open.length && shipped) logger.info(`[mintsoft] despatch sync checked ${open.length} order(s), ${shipped} shipped`)
}

export const config = {
  name: "mintsoft-sync-despatches",
  schedule: "*/2 * * * *",
}
