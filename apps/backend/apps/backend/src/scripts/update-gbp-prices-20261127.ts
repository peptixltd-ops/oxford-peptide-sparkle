/**
 * One-off: set GBP list prices for RT GLP (retatrutide), plain BPC-157, and KLOW.
 * Does not touch BPC-157 / TB-500 Mix or any other product.
 *   npx medusa exec ./src/scripts/update-gbp-prices-20261127.ts
 */
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateProductVariantsWorkflow } from "@medusajs/medusa/core-flows"

const TARGETS: Array<{ handle: string; title: string; amount: number }> = [
  { handle: "retatrutide", title: "10mg", amount: 50 },
  { handle: "retatrutide", title: "20mg", amount: 70 },
  { handle: "retatrutide", title: "30mg", amount: 85 },
  { handle: "retatrutide", title: "40mg", amount: 110 },
  { handle: "retatrutide", title: "50mg", amount: 130 },
  { handle: "retatrutide", title: "60mg", amount: 150 },
  { handle: "bpc-157", title: "5mg", amount: 15 },
  { handle: "bpc-157", title: "10mg", amount: 23 },
  { handle: "klow", title: "80mg blend", amount: 110 },
]

export default async function updateGbpPrices({ container }: { container: any }) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const handles = [...new Set(TARGETS.map((t) => t.handle))]
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "title", "variants.id", "variants.title", "variants.sku", "variants.prices.id", "variants.prices.amount", "variants.prices.currency_code"],
    filters: { handle: handles },
  })
  const byHandle = new Map((products as any[]).map((p) => [p.handle, p]))
  const fixes: Array<{ id: string; prices: Array<{ currency_code: string; amount: number }>; _l: string }> = []
  for (const t of TARGETS) {
    const product = byHandle.get(t.handle)
    if (!product) throw new Error(`product missing: ${t.handle}`)
    const variant = (product.variants || []).find((v: any) => v.title === t.title)
    if (!variant) throw new Error(`variant missing: ${t.handle} ${t.title}`)
    const gbp = (variant.prices || []).find((p: any) => p.currency_code === "gbp")
    const before = gbp ? Number(gbp.amount) : null
    fixes.push({
      id: variant.id,
      prices: [{ currency_code: "gbp", amount: t.amount }],
      _l: `${product.title} ${t.title} ${before}->${t.amount}`,
    })
  }
  logger.info(`updating ${fixes.length} GBP prices: ${fixes.map((f) => f._l).join("; ")}`)
  await updateProductVariantsWorkflow(container).run({
    input: { product_variants: fixes.map(({ _l, ...row }) => row) },
  })
  logger.info("done")
}
