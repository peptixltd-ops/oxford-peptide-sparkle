import { mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs"
import { join, resolve } from "node:path"
import { TEMPLATES, renderEmail } from "../lib/email/templates"

/**
 * Renders every email template with sample data to HTML (+ a subjects index).
 * PNGs are produced by scripts/email-previews-png.py.
 *   EMAIL_PREVIEW_DIR=/workspace/orp/flows/medusa_previews npx medusa exec ./src/scripts/render-email-previews.ts
 */
export default async function renderPreviews() {
  const out = resolve(process.env.EMAIL_PREVIEW_DIR || "../../../../../flows/medusa_previews")
  const assets = join(out, "assets")
  mkdirSync(assets, { recursive: true })
  const repo = resolve(__dirname, "../../../../../..")
  const copies: Array<[string, string]> = [
    [join(repo, "apps/storefront/public/brand/oxford-logo-email.png"), "oxford-logo-email.png"],
    [join(repo, "src/assets/vial-retatrutide.png"), "vial-retatrutide.png"],
    [join(repo, "src/assets/vial-tirzepatide.png"), "vial-tirzepatide.png"],
  ]
  for (const [from, to] of copies) if (existsSync(from)) copyFileSync(from, join(assets, to))
  process.env.EMAIL_ASSET_BASE = "assets"

  const items = [
    { title: "Retatrutide", subtitle: "Research Peptide (Lyophilised, HPLC ≥99%)", variant: "10mg", quantity: 1, unit_price: 59, total: 59, thumbnail: "assets/vial-retatrutide.png" },
    { title: "Tirzepatide", subtitle: "Research Peptide (Lyophilised, HPLC ≥99%)", variant: "10mg", quantity: 1, unit_price: 60, total: 60, thumbnail: "assets/vial-tirzepatide.png" },
  ]
  const address = { first_name: "Bob", last_name: "Example", address_1: "1 Sample Street", city: "London", postal_code: "SW1A 1AA", country_code: "gb" }
  const order = {
    order_number: "#PP48213", display_id: 1001, email: "bob@example.com", first_name: "Bob", customer_name: "Bob Example", phone: "+447700900123",
    currency: "gbp", items, subtotal: 119, shipping_total: 0, discount_total: 11.9, discount_codes: "SAVED10", total: 107.1,
    shipping_address: address, payment_provider: "pp_niftipay_niftipay", placed_at: "04/11/2026, 18:58:00",
    order_url: "https://oxfordresearchpeptides.com/account", admin_url: "https://admin.oxfordresearchpeptides.com/app/orders/order_123",
  }
  const cart = { first_name: "Bob", currency: "gbp", items, cart_url: "https://oxfordresearchpeptides.com/cart/restore/cart_123" }
  const samples: Record<string, Record<string, unknown>> = {
    "marketing.welcome": { code: "OXFORDWELCOME10" },
    "marketing.abandoned_checkout_1": cart,
    "marketing.abandoned_checkout_2": cart,
    "marketing.abandoned_checkout_3": cart,
    "marketing.abandoned_checkout_4": cart,
    "marketing.abandoned_checkout_5": cart,
    "marketing.abandoned_cart": { ...cart, first_name: undefined },
    "marketing.post_purchase_d25": { first_name: "Bob" },
    "marketing.winback_d60": { first_name: "Bob" },
    "order.placed": order,
    "order.placed.staff": order,
    "order.shipment_created": { ...order, tracking: [{ number: "QF123456789GB", url: "https://www.royalmail.com/track-your-item#/tracking-results/QF123456789GB" }] },
    "payment.refunded": { ...order, amount: 59 },
    "auth.password_reset": { reset_url: "https://oxfordresearchpeptides.com/account/reset-password?token=sample&email=bob%40example.com" },
    "customer.account_invite": { first_name: "Bob", activate_url: "https://oxfordresearchpeptides.com/account/reset-password?token=sample&email=bob%40example.com" },
    "user.invite": { invite_url: "https://api.oxfordresearchpeptides.com/app/invite?token=sample" },
  }
  const index: string[] = ["| File | Template | Type | Subject |", "|---|---|---|---|"]
  let n = 0
  for (const t of Object.keys(TEMPLATES)) {
    const r = renderEmail(t, samples[t] || {}, t === "order.placed.staff" ? "info@oxfordresearchpeptides.com" : "bob@example.com")
    const file = `${String(++n).padStart(2, "0")}-${t.replace(/\./g, "-")}.html`
    writeFileSync(join(out, file), r.html)
    writeFileSync(join(out, file.replace(/\.html$/, ".txt")), `Subject: ${r.subject}\n\n${r.text}\n`)
    index.push(`| ${file} | ${t} | ${r.marketing ? "marketing (consent + unsubscribe)" : "transactional"} | ${r.subject} |`)
  }
  writeFileSync(join(out, "INDEX.md"), `# Medusa email previews\nFrom: Oxford Research Peptides <info@oxfordresearchpeptides.com>\nSample data; PNG next to each HTML.\n\n${index.join("\n")}\n`)
  console.log(`rendered ${n} templates to ${out}`)
}
