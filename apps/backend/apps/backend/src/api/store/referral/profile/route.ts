import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { ReferralError, upsertReferralProfile } from "../../../../lib/referral-program"

async function actor(req: MedusaRequest) {
  const id = (req as MedusaRequest & { auth_context?: { actor_id?: string } }).auth_context?.actor_id
  if (!id) return null
  try {
    const customer = await req.scope.resolve(Modules.CUSTOMER).retrieveCustomer(id)
    return { id: customer.id as string, email: customer.email as string, phone: (customer.phone as string | null) || null }
  } catch {
    return null
  }
}

function fail(res: MedusaResponse, error: unknown) {
  if (error instanceof ReferralError) {
    res.status(error.status).json({ success: false, error: error.message })
    return
  }
  throw error
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const customer = await actor(req)
  if (!customer?.email) {
    res.status(401).json({ success: false, error: "Sign in to load your referral link." })
    return
  }
  try {
    res.json(await upsertReferralProfile(req.scope, { email: customer.email, customerId: customer.id, phone: customer.phone }))
  } catch (error) {
    fail(res, error)
  }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as { email?: string; phone?: string; website?: string }
  if (body.website) {
    res.json({ success: true })
    return
  }
  const customer = await actor(req)
  try {
    res.json(await upsertReferralProfile(req.scope, {
      email: customer?.email || body.email,
      customerId: customer?.id,
      phone: body.phone || customer?.phone,
    }))
  } catch (error) {
    fail(res, error)
  }
}
