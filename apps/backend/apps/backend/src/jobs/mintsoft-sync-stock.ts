import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MINTSOFT_MODULE } from "../modules/mintsoft"
import type MintsoftModuleService from "../modules/mintsoft/service"
import { syncStockFromMintsoft } from "../lib/mintsoft/sync"

/**
 * Hourly (at :20, so it runs after a despatch sync): set Medusa's stocked quantity at the
 * 3PL stock location to Mintsoft's on-hand level for every SKU. Medusa still subtracts its
 * own reservations for unshipped orders, so "available" stays correct.
 * Off unless MINTSOFT_STOCK_SYNC=true.
 */
export default async function mintsoftSyncStock(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const mintsoft = container.resolve<MintsoftModuleService>(MINTSOFT_MODULE)
  if (!mintsoft.isConfigured || !mintsoft.config.stockSync) return
  try {
    await syncStockFromMintsoft(container)
  } catch (e: any) {
    logger.error(`[mintsoft] stock sync failed: ${e.message}`)
  }
}

export const config = {
  name: "mintsoft-sync-stock",
  schedule: "20 * * * *",
}
