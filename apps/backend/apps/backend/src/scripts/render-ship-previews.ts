import { mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs"
import { join, resolve } from "node:path"
import { renderEmail } from "../lib/email/templates"

/** Renders the confirmation (with Pay-by-bank discount) + shipping emails to HTML for review. */
export default async function renderShip() {
  const out = resolve(process.env.EMAIL_PREVIEW_DIR || "/tmp/ship-previews")
  const assets = join(out, "assets")
  mkdirSync(assets, { recursive: true })
  const logo = "/opt/orp/medusa/apps/storefront/public/brand/oxford-logo-email.png"
  if (existsSync(logo)) copyFileSync(logo, join(assets, "oxford-logo-email.png"))
  process.env.EMAIL_ASSET_BASE = "assets"
  const items = [
    { title: "KLOW", subtitle: "Research Peptide (Lyophilised, HPLC ≥99%)", variant: "80mg blend", quantity: 1, unit_price: 50, total: 50, thumbnail: null },
    { title: "TB-500", subtitle: "Research Peptide (Lyophilised, HPLC ≥99%)", variant: "10mg", quantity: 2, unit_price: 23, total: 46, thumbnail: null },
  ]
  const address = { first_name: "Alex", last_name: "Sample", address_1: "1 Sample Street", city: "London", postal_code: "SW1A 1AA", country_code: "gb" }
  const base = {
    order_number: "#PP482913", display_id: 482913, email: "alex@example.com", first_name: "Alex", customer_name: "Alex Sample",
    currency: "gbp", items, subtotal: 96, shipping_total: 0, discount_total: 4.8, discount_codes: undefined, pay_by_bank: true, pay_by_bank_amount: 4.8,
    total: 91.2, shipping_address: address, payment_provider: "pp_wallid_wallid", placed_at: "20/11/2026, 10:00:00",
    order_url: "https://oxfordresearchpeptides.com/account",
  }
  const tr = [{ number: "MZ670991017GB", url: "https://www.royalmail.com/portal/rm/track?trackNumber=MZ670991017GB" }]
  const set: Record<string, [string, any]> = {
    "01-order-confirmation-pay-by-bank-discount": ["order.placed", base],
    "02-order-shipped-with-tracking": ["order.shipment_created", { ...base, tracking: tr }],
    "03-order-shipped-no-tracking": ["order.shipment_created", { ...base, tracking: [] }],
    "04-tracking-update": ["order.shipment_tracking", { ...base, tracking: tr }],
  }
  for (const [name, [t, d]] of Object.entries(set)) {
    const r = renderEmail(t, d, "alex@example.com")
    writeFileSync(join(out, `${name}.html`), r.html)
    console.log(name, "|", r.subject)
  }
}
