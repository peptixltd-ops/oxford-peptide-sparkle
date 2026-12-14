import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

/** Tells the storefront which payment methods are usable on this environment (no secrets returned). */
export async function GET(_req: MedusaRequest, res: MedusaResponse) {
  const testMode = (m?: string) => ["sandbox", "test"].includes(String(m || "sandbox").toLowerCase()) || process.env.ALLOW_LIVE_PAYMENTS === "true"
  res.json({
    niftipay: { provider_id: "pp_niftipay_niftipay", enabled: Boolean(process.env.NIFTIPAY_API_KEY && process.env.NIFTIPAY_INTEGRATION_ID && testMode(process.env.NIFTIPAY_MODE)), mode: process.env.NIFTIPAY_MODE || "sandbox" },
    wallid: { provider_id: "pp_wallid_wallid", enabled: Boolean(process.env.WALLID_KEY_ID && process.env.WALLID_KEY_SECRET && testMode(process.env.WALLID_MODE)), mode: process.env.WALLID_MODE || "sandbox" },
    squarecard: { provider_id: "pp_squarecard_squarecard", enabled: Boolean(process.env.AE_PAY_SECRET && process.env.AE_PAY_SITE && testMode(process.env.AE_PAY_MODE)), mode: process.env.AE_PAY_MODE || "sandbox" },
    sandbox: { provider_id: "pp_sandbox_sandbox", enabled: false, mode: "sandbox" },
  })
}
