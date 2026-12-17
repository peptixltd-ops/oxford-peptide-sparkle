import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { ReferralError, claimReferralCredit } from "../../../../lib/referral-program"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as { referrer_code?: string; email?: string; phone?: string; website?: string }
  if (body.website) {
    res.json({ success: true })
    return
  }
  try {
    res.json(await claimReferralCredit(req.scope, { referrerCode: body.referrer_code, email: body.email, phone: body.phone }))
  } catch (error) {
    if (error instanceof ReferralError) {
      res.status(error.status).json({ success: false, error: error.message })
      return
    }
    req.scope.resolve(ContainerRegistrationKeys.LOGGER).warn(`[referral] claim ${(error as Error).message}`)
    res.status(500).json({ success: false, error: "Referral credits are unavailable. Please try again." })
  }
}
