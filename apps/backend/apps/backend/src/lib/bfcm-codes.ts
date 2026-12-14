import { Modules } from "@medusajs/framework/utils"

export const BFCM_PREFIX = "BLACKFRIDAY-"
export const BFCM_CAMPAIGN = "bfcm-2026"
export const BFCM_MISMATCH =
  "This code is exclusive to the inbox it was sent to. Use the email address from your offer email."

export const normEmail = (e?: string | null) => String(e || "").trim().toLowerCase()
export const normCode = (c?: string | null) => String(c || "").trim().toUpperCase()
export const isBfcmCode = (code?: string | null) => normCode(code).startsWith(BFCM_PREFIX)
export const emailsMatch = (a?: string | null, b?: string | null) => {
  const x = normEmail(a)
  const y = normEmail(b)
  return !!x && !!y && x === y
}

export async function boundEmailForCode(scope: { resolve: (k: string) => any }, code: string): Promise<string | null> {
  const promo = scope.resolve(Modules.PROMOTION)
  const [row] = await promo.listPromotions({ code: normCode(code) }, { take: 1 })
  if (!row) return null
  const meta = (row.metadata || {}) as Record<string, unknown>
  if (String(meta.campaign || "") === BFCM_CAMPAIGN || isBfcmCode(code)) {
    const email = normEmail(meta.email as string)
    return email || null
  }
  return null
}
