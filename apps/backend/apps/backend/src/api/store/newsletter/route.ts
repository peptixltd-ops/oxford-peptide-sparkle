import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { subscribeNewsletter } from "../../../lib/newsletter-signup"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as { website?: string }
  if (body.website) {
    res.json({ success: true })
    return
  }
  try {
    const result = await subscribeNewsletter(req.scope, req.body || {})
    const { status, ...body } = result
    res.status(status).json(body)
  } catch (error) {
    req.scope.resolve(ContainerRegistrationKeys.LOGGER).warn(`[newsletter] ${(error as Error).message}`)
    res.status(500).json({ success: false, error: "Newsletter is unavailable." })
  }
}
