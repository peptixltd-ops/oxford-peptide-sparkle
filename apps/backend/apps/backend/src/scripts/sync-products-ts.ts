import { readFileSync } from "node:fs"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import { createProductsWorkflow, updateProductVariantsWorkflow } from "@medusajs/medusa/core-flows"
import { applyPreviewCatalogueLocks, lockedSku } from "./preview-catalogue-locks"

export default async function sync({ container }: any) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const src = JSON.parse(readFileSync(`${process.cwd()}/data/products-ts.json`, "utf8")) as any[]
  const { data: existing } = await query.graph({ entity: "product", fields: ["id", "handle", "variants.id", "variants.title", "variants.sku", "variants.prices.amount", "variants.prices.currency_code", "categories.id", "sales_channels.id", "shipping_profile.id"] })
  const ref = existing.find((p: any) => p.handle === "bpc-157")
  const peptideCat = ref.categories[0].id
  const sc = ref.sales_channels[0].id
  const fulfil = container.resolve(Modules.FULFILLMENT)
  const [profile] = await fulfil.listShippingProfiles({ type: "default" })
  const byHandle = new Map(existing.map((p: any) => [p.handle, p]))
  const create = src.filter((p) => !byHandle.has(p.slug))
  const priceFixes: any[] = []
  for (const p of src) {
    const e: any = byHandle.get(p.slug); if (!e) continue
    for (const v of p.variants) {
      const ev = e.variants.find((x: any) => x.title === v.label || x.title === v.id)
      if (!ev) { logger.warn(`variant missing ${p.slug} ${v.label}`); continue }
      if (lockedSku(ev.sku)) continue
      const gbp = ev.prices.find((x: any) => x.currency_code === "gbp")
      if (!gbp || Number(gbp.amount) !== v.price) priceFixes.push({ id: ev.id, prices: [{ currency_code: "gbp", amount: v.price }], _l: `${p.slug} ${v.label} ${gbp?.amount}->${v.price}` })
    }
  }
  logger.info(`create ${create.length}: ${create.map((p) => p.slug).join(",")}`)
  logger.info(`price fixes: ${priceFixes.map((f) => f._l).join("; ") || "none"}`)
  if (priceFixes.length) await updateProductVariantsWorkflow(container).run({ input: { product_variants: priceFixes.map(({ _l, ...r }) => r) } })
  if (!create.length) {
    await applyPreviewCatalogueLocks(container)
    return
  }
  await createProductsWorkflow(container).run({ input: { products: create.map((p) => ({
    title: p.name, handle: p.slug, description: p.description, status: ProductStatus.PUBLISHED,
    shipping_profile_id: profile.id, category_ids: [peptideCat], sales_channels: [{ id: sc }],
    thumbnail: `/products/${p.slug}.webp`, images: [{ url: `/products/${p.slug}.webp` }],
    metadata: { purity: p.purity, vendor: "Oxford Research Peptides", research_use_only: true, inventory_status: "unverified_products_ts", source: "src/lib/products.ts@origin/main" },
    options: [{ title: "Strength", values: p.variants.map((v: any) => v.label) }],
    variants: p.variants.map((v: any) => ({ title: v.label, sku: `ORP-${p.slug.toUpperCase()}-${v.id.toUpperCase()}`.replace(/[^A-Z0-9-]/g, "-"), manage_inventory: false,
      options: { Strength: v.label }, prices: [{ amount: v.price, currency_code: "gbp" }] })),
  })) } })
  await applyPreviewCatalogueLocks(container)
  logger.info("done")
}
