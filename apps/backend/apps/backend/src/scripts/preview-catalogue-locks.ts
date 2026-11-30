/**
 * Preview-only catalogue locks for Oxford Research Peptides.
 * Re-applies manual prices and must not be overwritten by a Shopify re-import
 * or a products-ts/catalogue sync. These SKUs also must not be deleted.
 */
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateProductVariantsWorkflow } from "@medusajs/medusa/core-flows"

export type LockedPrice = { amount: number; currency_code: string; reason: string }
export type CatalogueLocks = {
  protected_prices: Record<string, LockedPrice>
  protected_handles: string[]
  do_not_delete_skus: string[]
}

export function loadPreviewCatalogueLocks(cwd = process.cwd()): CatalogueLocks {
  const path = resolve(cwd, "data/preview-catalogue-locks.json")
  return JSON.parse(readFileSync(path, "utf8"))
}

export function lockedSku(sku: string | null | undefined, locks = loadPreviewCatalogueLocks()) {
  const key = String(sku || "").toUpperCase()
  return Boolean(locks.protected_prices[key] || locks.do_not_delete_skus.includes(key))
}

export async function applyPreviewCatalogueLocks(container: any) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const locks = loadPreviewCatalogueLocks()
  const { data: variants } = await query.graph({
    entity: "product_variant",
    fields: ["id", "sku", "title", "product.handle", "product.id", "prices.amount", "prices.currency_code"],
  })
  const bySku = new Map((variants as any[]).map((v) => [String(v.sku || "").toUpperCase(), v]))
  const missing = Object.keys(locks.protected_prices).filter((sku) => !bySku.has(sku))
  if (missing.length) logger.warn(`[preview-locks] locked SKUs not in Medusa yet: ${missing.join(", ")}`)

  const priceFixes: Array<{ id: string; prices: Array<{ currency_code: string; amount: number }>; _l: string }> = []
  for (const [sku, lock] of Object.entries(locks.protected_prices)) {
    const variant = bySku.get(sku)
    if (!variant) continue
    const gbp = (variant.prices || []).find((p: any) => p.currency_code === (lock.currency_code || "gbp"))
    if (!gbp || Number(gbp.amount) !== Number(lock.amount)) {
      priceFixes.push({
        id: variant.id,
        prices: [{ currency_code: lock.currency_code || "gbp", amount: lock.amount }],
        _l: `${sku} ${gbp?.amount ?? "none"}->${lock.amount}`,
      })
    }
  }
  if (priceFixes.length) {
    await updateProductVariantsWorkflow(container).run({
      input: { product_variants: priceFixes.map(({ _l, ...row }) => row) },
    })
  }
  logger.info(`[preview-locks] reapplied ${priceFixes.length} price(s): ${priceFixes.map((f) => f._l).join("; ") || "already current"}`)
  return { locks, priceFixes }
}
