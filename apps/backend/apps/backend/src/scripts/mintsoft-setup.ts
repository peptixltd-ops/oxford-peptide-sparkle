import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MINTSOFT_MODULE } from "../modules/mintsoft"
import type MintsoftModuleService from "../modules/mintsoft/service"

/**
 * Setup helper – run with:   npx medusa exec ./src/scripts/mintsoft-setup.ts
 *
 * Prints the IDs you need for .env (warehouses, courier services, stock locations,
 * shipping options) and checks every Medusa SKU exists in Mintsoft. Changes nothing.
 */
export default async function mintsoftSetup({ container }: ExecArgs) {
  const mintsoft = container.resolve<MintsoftModuleService>(MINTSOFT_MODULE)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const log = (...a: any[]) => console.log(...a)
  const section = (t: string) => log(`\n=== ${t} ${"=".repeat(Math.max(0, 60 - t.length))}`)

  section("Mintsoft connection")
  if (!mintsoft.client.isConfigured) {
    log("✗ No credentials. Set MINTSOFT_API_KEY, or MINTSOFT_USERNAME + MINTSOFT_PASSWORD.")
    return
  }
  let warehouses: any[] = []
  try {
    warehouses = await mintsoft.client.getWarehouses()
    log("✓ Authenticated")
  } catch (e: any) {
    log(`✗ ${e.message}`)
    return
  }

  section("Mintsoft warehouses  → MINTSOFT_WAREHOUSE_ID")
  for (const w of warehouses ?? []) log(`  ${w.ID ?? w.Id}\t${w.Name}`)
  log(`  (currently set: ${mintsoft.config.warehouseId ?? "none"})`)

  section("Mintsoft courier services  → MINTSOFT_COURIER_MAP values")
  try {
    const couriers = await mintsoft.client.getCourierServices()
    for (const c of couriers ?? []) log(`  ${c.ID ?? c.Id}\t${c.Name ?? c.Description ?? JSON.stringify(c)}`)
  } catch (e: any) {
    log(`  (couldn't list – ask the 3PL which service names to use) ${e.message}`)
  }

  section("Mintsoft order statuses")
  try {
    for (const [id, name] of await mintsoft.statusNames()) log(`  ${id}\t${name}`)
  } catch (e: any) {
    log(`  ${e.message}`)
  }

  section("Medusa stock locations  → MINTSOFT_STOCK_LOCATION_ID")
  const { data: locations } = await query.graph({ entity: "stock_location", fields: ["id", "name"] })
  for (const l of locations as any[]) log(`  ${l.id}\t${l.name}`)

  section("Medusa shipping options  → MINTSOFT_COURIER_MAP keys")
  const { data: options } = await query.graph({ entity: "shipping_option", fields: ["id", "name"] })
  for (const o of options as any[]) log(`  "${o.name}"`)

  if (mintsoft.config.warehouseId) {
    section("SKU check (Medusa variants vs Mintsoft products)")
    const levels = await mintsoft.client.getStockLevels(mintsoft.config.warehouseId)
    const msSkus = new Map<string, number>()
    for (const l of levels ?? []) if (l?.SKU) msSkus.set(String(l.SKU).trim().toUpperCase(), Number(l.Level ?? 0))

    const { data: variants } = await query.graph({
      entity: "product_variant",
      fields: ["sku", "title", "product.title"],
    })
    let ok = 0
    const missing: string[] = []
    for (const v of variants as any[]) {
      if (!v.sku) {
        missing.push(`  (no SKU)  ${v.product?.title} – ${v.title}`)
        continue
      }
      if (msSkus.has(String(v.sku).trim().toUpperCase())) ok++
      else missing.push(`  ${v.sku}  ${v.product?.title} – ${v.title}`)
    }
    log(`  ✓ ${ok} variant SKU(s) found in Mintsoft`)
    if (missing.length) {
      log(`  ✗ ${missing.length} not found in Mintsoft (orders containing these will be rejected):`)
      missing.forEach((m) => log(m))
    }
  }
  log("")
}
