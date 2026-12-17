import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { hmacHex } from "../../../../lib/payment-safety"

/**
 * The card box's address for the storefront: GET {paySite}/secure-card/?t=<ticket>. The ticket is
 * {exp}.{hex HMAC_SHA256(secret, "maef-sq-frame|" + exp)} and lasts three hours; it only lets the frame load.
 * No payment session is involved, so the box can sit on the checkout before a basket exists. No secrets returned.
 */
const TICKET_TTL_SEC = 3 * 60 * 60

export async function GET(_req: MedusaRequest, res: MedusaResponse) {
  const secret = String(process.env.AE_PAY_SECRET || "")
  const site = String(process.env.AE_PAY_SITE || "").replace(/\/$/, "")
  const mode = String(process.env.AE_PAY_MODE || "sandbox").toLowerCase()
  const usable = ["sandbox", "test"].includes(mode) || process.env.ALLOW_LIVE_PAYMENTS === "true"
  if (!secret || !site || !/^[0-9a-f]{64}$/i.test(secret) || !usable) {
    res.status(404).json({ message: "Card checkout is not available." })
    return
  }
  const exp = Math.floor(Date.now() / 1000) + TICKET_TTL_SEC
  const ticket = `${exp}.${hmacHex(secret, `maef-sq-frame|${exp}`)}`
  res.json({ frame_url: `${site}/secure-card/?t=${encodeURIComponent(ticket)}`, pay_origin: site, expires_at: exp })
}
