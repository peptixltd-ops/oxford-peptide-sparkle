/**
 * Idempotent preview-only catalogue additions and price locks for Oxford
 * Research Peptides. Creates GLOW and new size variants, applies manual
 * prices, and leaves Shopify / production untouched.
 *
 *   npx medusa exec ./src/scripts/apply-preview-catalogue-additions.ts
 */
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import { generateEntityId } from "@medusajs/utils"
import {
  createProductsWorkflow,
  createProductVariantsWorkflow,
  updateProductVariantsWorkflow,
} from "@medusajs/medusa/core-flows"
import { applyPreviewCatalogueLocks, loadPreviewCatalogueLocks } from "./preview-catalogue-locks"

const SALES_CHANNEL = "Oxford Research Peptides"

type NewVariant = {
  handle: string
  title: string
  option_value: string
  sku: string
  price: number
}

const NEW_PRODUCT = {
  title: "GLOW",
  handle: "glow",
  description: "Multi-peptide research blend (GHK-Cu, BPC-157, TB-500). Lyophilised powder for in-vitro laboratory research only.",
  thumbnail: "/products/glow.webp",
  purity: ">99% Purity",
  variant: { title: "50mg", option_value: "50mg", sku: "ORP-GLOW-50MG", price: 100 },
}

const NEW_VARIANTS: NewVariant[] = [
  { handle: "ghk-cu", title: "100mg", option_value: "100mg", sku: "ORP-GHK-CU-100MG", price: 35 },
  { handle: "nad", title: "1000mg", option_value: "1000mg", sku: "ORP-NAD-1000MG", price: 99 },
  { handle: "igf-lr3", title: "0.1mg", option_value: "0.1mg", sku: "ORP-IGF-LR3-0.1MG", price: 25 },
  { handle: "bpc-tb500", title: "10mg blend", option_value: "10mg blend", sku: "ORP-BPC-TB500-MIX-10MG", price: 45 },
  { handle: "tesamorelin", title: "20mg", option_value: "20mg", sku: "ORP-TESAMORELIN-20MG", price: 98 },
]

const PRICE_UPDATES: Array<{ sku: string; price: number }> = [
  { sku: "ORP-GHK-CU-50MG", price: 21 },
  { sku: "ORP-NAD-500MG", price: 60 },
  { sku: "ORP-SS31-10MG", price: 55 },
  { sku: "ORP-BPC-TB500-MIX-20MG", price: 60 },
  { sku: "ORP-TESAMORELIN-10MG", price: 68 },
]

async function ensureOptionValue(pg: any, productId: string, optionId: string, value: string) {
  const existing = await pg.raw(
    `select id from product_option_value where option_id = ? and value = ? and deleted_at is null limit 1`,
    [optionId, value],
  )
  const row = existing.rows?.[0] || existing[0]
  if (row?.id) return row.id as string
  const id = generateEntityId(undefined, "optval")
  await pg.raw(
    `insert into product_option_value (id, value, option_id, created_at, updated_at) values (?, ?, ?, now(), now())`,
    [id, value, optionId],
  )
  const link = await pg.raw(
    `select id from product_product_option where product_id = ? and product_option_id = ? and deleted_at is null limit 1`,
    [productId, optionId],
  )
  const ppo = link.rows?.[0] || link[0]
  if (ppo?.id) {
    const ppoValId = generateEntityId(undefined, "ppov")
    await pg.raw(
      `insert into product_product_option_value (id, product_product_option_id, product_option_value_id, created_at, updated_at)
       values (?, ?, ?, now(), now())
       on conflict do nothing`,
      [ppoValId, ppo.id, id],
    )
  }
  return id
}

export default async function applyPreviewCatalogueAdditions({ container }: any) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const fulfil = container.resolve(Modules.FULFILLMENT)

  const { data: products } = await query.graph({
    entity: "product",
    fields: [
      "id", "handle", "title", "status",
      "options.id", "options.title",
      "variants.id", "variants.title", "variants.sku", "variants.prices.amount", "variants.prices.currency_code",
      "categories.id", "sales_channels.id", "shipping_profile.id",
    ],
  })
  const byHandle = new Map((products as any[]).map((p) => [p.handle, p]))
  const allVariants = (products as any[]).flatMap((p) => (p.variants || []).map((v: any) => ({ ...v, handle: p.handle, product_id: p.id })))
  const bySku = new Map(allVariants.map((v: any) => [String(v.sku || "").toUpperCase(), v]))

  const ref = byHandle.get("ghk-cu") || byHandle.get("klow") || byHandle.get("bpc-157")
  if (!ref) throw new Error("Could not find a reference ORP product for sales channel / category / shipping profile")
  const [defaultProfile] = await fulfil.listShippingProfiles({ type: "default" })
  const shippingProfileId = ref.shipping_profile?.id || defaultProfile?.id
  const categoryId = ref.categories?.[0]?.id
  const { data: channels } = await query.graph({ entity: "sales_channel", fields: ["id", "name"] })
  const channel = (channels as any[]).find((c) => c.name === SALES_CHANNEL) || (channels as any[])[0]
  const salesChannelId = channel?.id || ref.sales_channels?.[0]?.id

  // --- GLOW product ---
  if (!byHandle.get("glow")) {
    logger.info("[preview-additions] creating GLOW 50mg")
    const { result } = await createProductsWorkflow(container).run({
      input: {
        products: [{
          title: NEW_PRODUCT.title,
          handle: NEW_PRODUCT.handle,
          description: NEW_PRODUCT.description,
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: shippingProfileId,
          category_ids: categoryId ? [categoryId] : [],
          sales_channels: salesChannelId ? [{ id: salesChannelId }] : [],
          thumbnail: NEW_PRODUCT.thumbnail,
          images: [{ url: NEW_PRODUCT.thumbnail }],
          metadata: {
            purity: NEW_PRODUCT.purity,
            vendor: "Oxford Research Peptides",
            research_use_only: true,
            inventory_status: "manual_preview_addition",
            source: "preview-catalogue-additions",
          },
          options: [{ title: "Strength", values: [NEW_PRODUCT.variant.option_value] }],
          variants: [{
            title: NEW_PRODUCT.variant.title,
            sku: NEW_PRODUCT.variant.sku,
            manage_inventory: false,
            options: { Strength: NEW_PRODUCT.variant.option_value },
            prices: [{ amount: NEW_PRODUCT.variant.price, currency_code: "gbp" }],
            metadata: { inventory_status: "manual_preview_addition", source: "preview-catalogue-additions" },
          }],
        }],
      },
    })
    logger.info(`[preview-additions] created GLOW id=${result?.[0]?.id}`)
  } else {
    logger.info("[preview-additions] GLOW already exists")
  }

  // Refresh after possible create
  const { data: refreshed } = await query.graph({
    entity: "product",
    fields: [
      "id", "handle",
      "options.id", "options.title",
      "variants.id", "variants.title", "variants.sku", "variants.prices.amount", "variants.prices.currency_code",
    ],
  })
  const productsNow = refreshed as any[]
  const handleNow = new Map(productsNow.map((p) => [p.handle, p]))
  const skuNow = new Map(productsNow.flatMap((p) => (p.variants || []).map((v: any) => [String(v.sku || "").toUpperCase(), { ...v, handle: p.handle, product_id: p.id }])))

  const variantsToCreate: any[] = []
  for (const spec of NEW_VARIANTS) {
    if (skuNow.get(spec.sku)) {
      logger.info(`[preview-additions] variant ${spec.sku} already exists`)
      continue
    }
    const product = handleNow.get(spec.handle)
    if (!product) throw new Error(`Product ${spec.handle} not found`)
    const option = (product.options || []).find((o: any) => o.title === "Strength") || product.options?.[0]
    if (!option?.id) throw new Error(`No Strength option on ${spec.handle}`)
    await ensureOptionValue(pg, product.id, option.id, spec.option_value)
    variantsToCreate.push({
      product_id: product.id,
      title: spec.title,
      sku: spec.sku,
      manage_inventory: false,
      options: { Strength: spec.option_value },
      prices: [{ amount: spec.price, currency_code: "gbp" }],
      metadata: { inventory_status: "manual_preview_addition", source: "preview-catalogue-additions" },
    })
  }
  if (variantsToCreate.length) {
    logger.info(`[preview-additions] creating variants: ${variantsToCreate.map((v) => v.sku).join(", ")}`)
    await createProductVariantsWorkflow(container).run({ input: { product_variants: variantsToCreate } })
  }

  // Price updates for existing variants (and any just-created ones that drifted)
  const { data: after } = await query.graph({
    entity: "product_variant",
    fields: ["id", "sku", "prices.amount", "prices.currency_code"],
  })
  const afterBySku = new Map((after as any[]).map((v) => [String(v.sku || "").toUpperCase(), v]))
  const locks = loadPreviewCatalogueLocks()
  const wanted = new Map<string, number>([
    ...PRICE_UPDATES.map((u) => [u.sku, u.price] as [string, number]),
    ...NEW_VARIANTS.map((u) => [u.sku, u.price] as [string, number]),
    [NEW_PRODUCT.variant.sku, NEW_PRODUCT.variant.price],
    ...Object.entries(locks.protected_prices).map(([sku, lock]) => [sku, lock.amount] as [string, number]),
  ])
  const priceFixes: any[] = []
  for (const [sku, amount] of wanted) {
    const variant = afterBySku.get(sku)
    if (!variant) {
      logger.warn(`[preview-additions] SKU ${sku} missing after create`)
      continue
    }
    const gbp = (variant.prices || []).find((p: any) => p.currency_code === "gbp")
    if (!gbp || Number(gbp.amount) !== Number(amount)) {
      priceFixes.push({
        id: variant.id,
        prices: [{ currency_code: "gbp", amount }],
        _l: `${sku} ${gbp?.amount ?? "none"}->${amount}`,
      })
    }
  }
  if (priceFixes.length) {
    logger.info(`[preview-additions] updating prices: ${priceFixes.map((f) => f._l).join("; ")}`)
    await updateProductVariantsWorkflow(container).run({
      input: { product_variants: priceFixes.map(({ _l, ...row }) => row) },
    })
  }

  await applyPreviewCatalogueLocks(container)
  logger.info("[preview-additions] done")
}
