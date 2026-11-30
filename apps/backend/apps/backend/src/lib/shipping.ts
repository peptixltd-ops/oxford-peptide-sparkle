/** Keep in sync with packages/config/shipping.mjs. Amounts are major GBP units. */

const FREE_FROM = { standard: 15, express: 15 } as const

export function quoteShipping(subtotal: number, country: string, method = "standard", opts: { publicPromo?: boolean } = {}) {
  const code = String(country || "").trim().toUpperCase()
  const goods = Number(subtotal)
  if (!Number.isFinite(goods) || goods < 0) throw new Error("A valid goods subtotal is required to quote shipping.")
  if (!code) throw new Error("A destination country is required.")
  if (code === "NO") throw new Error("Shipping to Norway is not available.")
  if (code === "RU" || code === "BY") throw new Error("Shipping to Russia and Belarus is not available.")
  if (code !== "GB") {
    return { country: code, method: "international", amount: 15, label: "International Shipping" }
  }
  const selected = method === "express" ? "express" : "standard"
  // Public Black Friday: only the UK Standard paid rate changes (£4.99).
  // Free-from is £15 for Standard and Express, always. International stays a flat £15.
  // `subtotal` should already be goods AFTER 30% and BEFORE Pay by bank when the promo is on the cart.
  if (opts.publicPromo && selected === "standard") {
    const freeFrom = FREE_FROM.standard
    const amount = goods >= freeFrom ? 0 : 4.99
    return { country: code, method: selected, amount, label: amount === 0 ? `UK Standard (free from £${freeFrom})` : "UK Standard" }
  }
  const paid = selected === "standard" ? 3.99 : 5.99
  const amount = goods >= FREE_FROM[selected] ? 0 : paid
  const label = selected === "standard" ? "UK Standard" : "UK Express"
  return { country: code, method: selected, amount, label: amount === 0 ? `${label} (free from £${FREE_FROM[selected]})` : label }
}

export function goodsSubtotal(context: { items?: Array<{ unit_price?: unknown; quantity?: unknown }>; item_total?: unknown }) {
  if (context?.item_total != null && context.item_total !== "") {
    const total = Number(context.item_total)
    if (Number.isFinite(total)) return total
  }
  return (context?.items || []).reduce((sum, item) => {
    const unit = Number(item.unit_price ?? 0)
    const qty = Number(item.quantity ?? 0)
    return sum + (Number.isFinite(unit) ? unit : 0) * (Number.isFinite(qty) ? qty : 0)
  }, 0)
}
