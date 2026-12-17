import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'

/**
 * Server-side "phone number required" rule for orders.
 *
 * The storefront already refuses to continue without a valid phone number;
 * this stops the same gap being used by calling the API directly.
 *
 *  - POST /store/carts/:id           -> a shipping/billing address sent without a usable phone is rejected
 *  - POST /store/carts/:id/complete  -> a cart whose shipping address has no phone is rejected,
 *    UNLESS money has already been taken for it (never strand a paid customer without an order).
 */
export const PHONE_REQUIRED_MESSAGE = 'A phone number is required so the courier can contact you about your delivery.'

/** At least 7 digits, only digits and + ( ) - and spaces. The storefront sends E.164 (+447...). */
export function isUsablePhone(value: unknown): boolean {
  const s = String(value ?? '').trim()
  if (!/^\+?[0-9 ()-]{7,24}$/.test(s)) return false
  return s.replace(/\D/g, '').length >= 7
}

const reject = (res: MedusaResponse) =>
  res.status(400).json({ type: 'invalid_data', message: PHONE_REQUIRED_MESSAGE, code: 'phone_required' })

/** Cart update: only checks addresses that are actually being sent. */
export async function requirePhoneOnAddressUpdate(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const body = (req.body || {}) as { shipping_address?: { phone?: unknown } | null; billing_address?: { phone?: unknown } | null }
  for (const a of [body.shipping_address, body.billing_address]) {
    if (a && typeof a === 'object' && !isUsablePhone(a.phone)) return reject(res)
  }
  next()
}

/** Cart completion: block unpaid carts with no phone on the shipping address. */
export async function requirePhoneOnComplete(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  try {
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
    const { data } = await query.graph({
      entity: 'cart',
      fields: ['id', 'shipping_address.phone', 'payment_collection.payments.id', 'payment_collection.payments.captured_at', 'payment_collection.payment_sessions.status'],
      filters: { id: req.params.id },
    })
    const cart = data[0] as any
    if (!cart) return next()
    if (isUsablePhone(cart.shipping_address?.phone)) return next()
    const sessions = cart.payment_collection?.payment_sessions || []
    const paid = (cart.payment_collection?.payments || []).length > 0 ||
      sessions.some((s: any) => ['authorized', 'captured'].includes(String(s?.status)))
    if (paid) return next()
    return reject(res)
  } catch {
    // Never block a checkout because this safety check itself failed.
    return next()
  }
}
