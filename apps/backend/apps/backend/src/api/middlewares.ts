import { authenticate, configureStoreSearch, defineMiddlewares, type MedusaNextFunction, type MedusaRequest, type MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { restrictDeliveryAdmin } from '../lib/restricted-admin'
import { requirePhoneOnAddressUpdate, requirePhoneOnComplete } from '../lib/require-phone'
import { BFCM_MISMATCH, boundEmailForCode, emailsMatch, isBfcmCode, normEmail } from '../lib/bfcm-codes'
import { isPublicBfPromoCode, PUBLIC_BF_PROMO_CODE, PUBLIC_BF_REJECT, publicBfPromoActiveFromRequest } from '../lib/bfcm-public-promo'
import { enforceCreditCodes } from '../lib/credit-guard'

/**
 * Customer discount codes are non-stackable: a cart may carry one customer
 * code at a time. PAYBYBANK5 is a payment-method discount and may sit
 * alongside that single customer code.
 */
const PAY_BY_BANK_CODE = 'PAYBYBANK5'
const isCustomerCode = (c: string) => c && c !== PAY_BY_BANK_CODE

async function oneCodePerCart(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const codes = ((req.body as { promo_codes?: string[] })?.promo_codes || []).map((c) => String(c).toUpperCase())
  const incoming = codes.filter(isCustomerCode)
  const promoLive = publicBfPromoActiveFromRequest(req)
  // While the public Black Friday offer is on, other codes (including personal
  // BLACKFRIDAY- codes) are refused so they never combine. Typing BLACKFRIDAY30
  // itself is allowed and does not double up.
  if (promoLive) {
    const others = incoming.filter((c) => !isPublicBfPromoCode(c))
    if (others.length) {
      res.status(400).json({ type: 'invalid_data', message: PUBLIC_BF_REJECT, code: 'bfcm_public_no_stack' })
      return
    }
  } else if (incoming.some(isPublicBfPromoCode)) {
    // Flag is off (or preview request has no secret): do not honour a typed BLACKFRIDAY30.
    res.status(400).json({ type: 'invalid_data', message: `"${PUBLIC_BF_PROMO_CODE}" isn't a valid discount code.` })
    return
  }
  if (incoming.length > 1) {
    res.status(400).json({ type: 'invalid_data', message: 'Only one discount code can be used per order.' })
    return
  }
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: 'cart', fields: ['id', 'promotions.code', 'promotions.is_automatic'], filters: { id: req.params.id } })
  const applied = ((data[0] as any)?.promotions || []).filter((p: any) => p?.code && !p.is_automatic && isCustomerCode(String(p.code).toUpperCase())).map((p: any) => String(p.code).toUpperCase())
  if (incoming.length && applied.length && !applied.includes(incoming[0])) {
    if (promoLive && isPublicBfPromoCode(incoming[0])) {
      return next() // public offer replaces any leftover customer code; never stacks
    }
    res.status(400).json({ type: 'invalid_data', message: `Only one discount code can be used per order. Remove ${applied[0]} first.` })
    return
  }
  next()
}

function creditCodes(requireEmail = false) {
  return async (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    const codes = (req.body as { promo_codes?: string[] } | undefined)?.promo_codes
    const message = await enforceCreditCodes(req.scope, req.params.id, codes, requireEmail)
    if (message) {
      res.status(400).json({ type: 'invalid_data', message, code: 'credit_code_rejected' })
      return
    }
    next()
  }
}


async function cartEmailAndCodes(req: MedusaRequest) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: 'cart',
    fields: ['id', 'email', 'promotions.code'],
    filters: { id: req.params.id },
  })
  const cart = (data[0] || {}) as { email?: string; promotions?: Array<{ code?: string }> }
  return cart
}

/** Unique Black Friday codes may only be used with the email they were issued to. */
function bfcmEmailGuard(opts: { requireEmail?: boolean } = {}) {
  return async (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    const cart = await cartEmailAndCodes(req)
    const body = (req.body || {}) as { promo_codes?: string[]; email?: string }
    const incoming = (body.promo_codes || []).map((c) => String(c).toUpperCase()).filter(isBfcmCode)
    const applied = (cart.promotions || []).map((p) => String(p?.code || '').toUpperCase()).filter(isBfcmCode)
    const toCheck = [...new Set([...incoming, ...applied])]
    if (!toCheck.length) return next()
    const email = normEmail(body.email) || normEmail(cart.email)
    for (const code of toCheck) {
      const bound = await boundEmailForCode(req.scope, code)
      if (!bound) continue
      // Discount links may apply the code before an email is entered.
      // Enforce as soon as an email is present, and always before the order is completed.
      if (!email && !opts.requireEmail) continue
      if (!email || !emailsMatch(email, bound)) {
        res.status(400).json({ type: 'invalid_data', message: BFCM_MISMATCH, code: 'bfcm_email_mismatch' })
        return
      }
    }
    next()
  }
}

export default defineMiddlewares({
  routes: [
    // Delivery-department accounts: orders + fulfilment only (see lib/restricted-admin.ts).
    {
      matcher: /^\/admin(\/.*)?$/,
      middlewares: [restrictDeliveryAdmin],
    },
    {
      method: ['POST'],
      matcher: '/store/search',
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    {
      method: ['POST'],
      matcher: '/store/carts/:id/promotions',
      middlewares: [oneCodePerCart, bfcmEmailGuard(), creditCodes()],
    },
    // Phone number is mandatory on every order (see lib/require-phone.ts).
    {
      method: ['POST'],
      matcher: '/store/carts/:id',
      middlewares: [requirePhoneOnAddressUpdate, bfcmEmailGuard(), creditCodes()],
    },
    {
      method: ['POST'],
      matcher: '/store/carts/:id/complete',
      middlewares: [requirePhoneOnComplete, bfcmEmailGuard({ requireEmail: true }), creditCodes(true)],
    },
    {
      matcher: '/store/referral*',
      middlewares: [authenticate('customer', ['session', 'bearer'], { allowUnauthenticated: true })],
    },
  ],
})
