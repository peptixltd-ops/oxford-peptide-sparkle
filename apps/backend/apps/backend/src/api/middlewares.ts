import { configureStoreSearch, defineMiddlewares, type MedusaNextFunction, type MedusaRequest, type MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'

/**
 * Discount codes are non-stackable: a cart may carry one code at a time.
 * Adding a different code while one is applied is refused (remove it first).
 */
async function oneCodePerCart(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const codes = ((req.body as { promo_codes?: string[] })?.promo_codes || []).map((c) => String(c).toUpperCase())
  if (codes.length > 1) {
    res.status(400).json({ type: 'invalid_data', message: 'Only one discount code can be used per order.' })
    return
  }
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: 'cart', fields: ['id', 'promotions.code', 'promotions.is_automatic'], filters: { id: req.params.id } })
  const applied = ((data[0] as any)?.promotions || []).filter((p: any) => p?.code && !p.is_automatic).map((p: any) => String(p.code).toUpperCase())
  if (codes.length && applied.length && !applied.includes(codes[0])) {
    res.status(400).json({ type: 'invalid_data', message: `Only one discount code can be used per order. Remove ${applied[0]} first.` })
    return
  }
  next()
}

export default defineMiddlewares({
  routes: [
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
  ],
})
