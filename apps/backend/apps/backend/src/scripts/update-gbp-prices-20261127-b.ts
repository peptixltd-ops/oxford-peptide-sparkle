/**
 * One-off: raise listed GBP variant prices only.
 * Leaves all other variants (and Mix, shipping, offers) untouched.
 *   npx medusa exec ./src/scripts/update-gbp-prices-20261127-b.ts
 */
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateProductVariantsWorkflow } from "@medusajs/medusa/core-flows"

const TARGETS: Array<{ handle: string; title: string; amount: number }> = [
  { handle: "tirzepatide", title: "10mg", amount: 47 },
  { handle: "tirzepatide", title: "40mg", amount: 93 },
  { handle: "tirzepatide", title: "50mg", amount: 116 },
  { handle: "tirzepatide", title: "60mg", amount: 140 },
  { handle: "cagrilintide", title: "10mg", amount: 67 },
  { handle: "igf-lr3", title: "1mg", amount: 85 },
  { handle: "ipamorelin", title: "10mg", amount: 55 },
  { handle: "semax", title: "10mg", amount: 29 },
  { handle: "semax", title: "30mg", amount: 55 },
  { handle: "pt-141", title: "10mg", amount: 40 },
  { handle: "ss-31", title: "50mg", amount: 120 },
  { handle: "mots-c", title: "10mg", amount: 25 },
  { handle: "mots-c", title: "40mg", amount: 80 },
  { handle: "selank", title: "10mg", amount: 30 },
  { handle: "tb-500", title: "10mg", amount: 30 },
  { handle: "nad", title: "500mg", amount: 63 },
  { handle: "bacteriostatic-water", title: "10mL", amount: 8 },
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
