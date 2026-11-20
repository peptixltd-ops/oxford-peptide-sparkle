import { configureStoreSearch, defineMiddlewares, type MedusaNextFunction, type MedusaRequest, type MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { restrictDeliveryAdmin } from '../lib/restricted-admin'
import { requirePhoneOnAddressUpdate, requirePhoneOnComplete } from '../lib/require-phone'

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
  if (incoming.length > 1) {
    res.status(400).json({ type: 'invalid_data', message: 'Only one discount code can be used per order.' })
    return
  }
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: 'cart', fields: ['id', 'promotions.code', 'promotions.is_automatic'], filters: { id: req.params.id } })
  const applied = ((data[0] as any)?.promotions || []).filter((p: any) => p?.code && !p.is_automatic && isCustomerCode(String(p.code).toUpperCase())).map((p: any) => String(p.code).toUpperCase())
  if (incoming.length && applied.length && !applied.includes(incoming[0])) {
    res.status(400).json({ type: 'invalid_data', message: `Only one discount code can be used per order. Remove ${applied[0]} first.` })
    return
  }
  next()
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
      middlewares: [oneCodePerCart],
    },
    // Phone number is mandatory on every order (see lib/require-phone.ts).
    {
      method: ['POST'],
      matcher: '/store/carts/:id',
      middlewares: [requirePhoneOnAddressUpdate],
    },
    {
      method: ['POST'],
      matcher: '/store/carts/:id/complete',
      middlewares: [requirePhoneOnComplete],
    },
  ],
})
