import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  MESSAGES,
  blocksNewCustomer,
  creditDenial,
  goodsSubtotal,
  isCreditCode,
  normalizeEmail,
  selfReferral,
  type AddressLike,
  type CreditKind,
  type OrderSnapshot,
} from "./credit-codes"

type Container = { resolve: (key: string) => any }
type Logger = { warn: (message: string) => void }

const ORDER_FIELDS = [
  "id", "email", "status", "payment_status", "canceled_at", "created_at",
  "shipping_address.address_1", "shipping_address.postal_code", "shipping_address.phone",
  "payment_collections.payments.refunds.amount",
  "promotions.code",
  "items.adjustments.code",
]

export function orderSnapshot(order: any): OrderSnapshot {
  const payments = (order?.payment_collections || []).flatMap((collection: any) => collection?.payments || [])
  const refunded = payments.some((payment: any) => (payment?.refunds || []).some((refund: any) => Number(refund?.amount) > 0))
  return {
    id: order?.id,
    status: order?.status,
    payment_status: order?.payment_status,
    canceled_at: order?.canceled_at,
    refunded,
  }
}

export function orderCodes(order: any): string[] {
  const codes = [
    ...(order?.promotions || []).map((promo: any) => promo?.code),
    ...(order?.items || []).flatMap((item: any) => (item?.adjustments || []).map((adjustment: any) => adjustment?.code)),
  ]
  return Array.from(new Set(codes.map((code) => String(code || "").trim().toUpperCase()).filter(isCreditCode)))
}

export function orderAddress(order: any): AddressLike {
  const address = order?.shipping_address || {}
  return { line1: address.address_1, postcode: address.postal_code }
}

export async function loadOrdersForEmail(container: Container, email: string, take = 20): Promise<any[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const emails = Array.from(new Set([String(email || "").trim(), normalizeEmail(email)].filter(Boolean)))
  const rows: any[] = []
  const seen = new Set<string>()
  for (const candidate of emails) {
    const { data } = await query.graph({
      entity: "order",
      fields: ORDER_FIELDS,
      filters: { email: candidate },
      pagination: { take, skip: 0 },
    })
    for (const row of data || []) {
      if (row?.id && !seen.has(row.id)) {
        seen.add(row.id)
        rows.push(row)
      }
    }
  }
  return rows
}

export async function loadOrder(container: Container, orderId: string): Promise<any | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "order", fields: ORDER_FIELDS, filters: { id: orderId } })
  return data?.[0] || null
}

type CreditRecord = {
  kind: CreditKind
  email: string
  expiresAt: Date | string | null
  referrerEmail?: string
  referrerPhones: string[]
  referrerAddresses: AddressLike[]
}

export async function referrerContext(container: Container, email: string | undefined, phone: string | null): Promise<{ phones: string[]; addresses: AddressLike[] }> {
  const phones = phone ? [phone] : []
  const addresses: AddressLike[] = []
  if (!email) return { phones, addresses }
  const newsletter = container.resolve("newsletter")
  const [subscriber] = await newsletter.listSubscribers({ email: normalizeEmail(email) }, { take: 1 })
  if (subscriber?.phone) phones.push(subscriber.phone)
  const orders = await loadOrdersForEmail(container, email, 15)
  for (const order of orders) {
    if (order?.shipping_address?.phone) phones.push(order.shipping_address.phone)
    const address = orderAddress(order)
    if (address.line1 && address.postcode) addresses.push(address)
  }
  return { phones, addresses }
}

async function lookupCredit(container: Container, code: string): Promise<CreditRecord | null> {
  const newsletter = container.resolve("newsletter")
  const [subscriber] = await newsletter.listSubscribers({ welcome_code: code }, { take: 1 })
  if (subscriber) {
    return { kind: "welcome", email: subscriber.email, expiresAt: subscriber.welcome_code_expires_at || null, referrerPhones: [], referrerAddresses: [] }
  }
  const referral = container.resolve("referral")
  const [friend] = await referral.listReferralRedemptions({ friend_code: code }, { take: 1 })
  if (friend) {
    const [account] = await referral.listReferralAccounts({ id: friend.account_id }, { take: 1 })
    const context = await referrerContext(container, account?.email, account?.phone || null)
    return {
      kind: "friend",
      email: friend.friend_email,
      expiresAt: friend.friend_code_expires_at || null,
      referrerEmail: account?.email,
      referrerPhones: context.phones,
      referrerAddresses: context.addresses,
    }
  }
  const [reward] = await referral.listReferralRedemptions({ reward_code: code }, { take: 1 })
  if (reward) {
    const [account] = await referral.listReferralAccounts({ id: reward.account_id }, { take: 1 })
    if (!account?.email) return null
    return { kind: "reward", email: account.email, expiresAt: reward.reward_expires_at || null, referrerPhones: [], referrerAddresses: [] }
  }
  return null
}

export async function creditCodeMessage(container: Container, input: {
  cartId: string
  codes?: string[]
  requireEmail?: boolean
  now?: Date
}): Promise<string | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "cart",
    fields: [
      "id", "email", "item_subtotal", "item_total",
      "shipping_address.first_name", "shipping_address.address_1", "shipping_address.postal_code", "shipping_address.phone",
      "promotions.code",
      "items.unit_price", "items.quantity",
    ],
    filters: { id: input.cartId },
  })
  const cart = data?.[0] as any
  if (!cart) return null
  const applied = (cart.promotions || []).map((promo: any) => String(promo?.code || "").toUpperCase())
  const incoming = (input.codes || []).map((code) => String(code || "").toUpperCase())
  const codes = Array.from(new Set([...incoming, ...applied])).filter(isCreditCode)
  if (!codes.length) return null

  const now = input.now || new Date()
  const subtotal = goodsSubtotal({ itemSubtotal: cart.item_subtotal, items: cart.items })
  const cartEmail = cart.email ? String(cart.email) : null
  const history = cartEmail ? await loadOrdersForEmail(container, cartEmail) : []
  const priorOrder = history.some((order) => blocksNewCustomer(orderSnapshot(order)))
  const address = cart.shipping_address
    ? { line1: cart.shipping_address.address_1, postcode: cart.shipping_address.postal_code }
    : null
  const cartPhone = cart.shipping_address?.phone || null

  for (const code of codes) {
    const record = await lookupCredit(container, code)
    if (!record) return MESSAGES.unknownCode
    const selfHit = record.kind === "friend" && Boolean(record.referrerEmail) && Boolean(selfReferral({
      referrerEmail: record.referrerEmail || "",
      friendEmail: cartEmail || record.email,
      referrerPhones: record.referrerPhones,
      friendPhones: cartPhone ? [cartPhone] : [],
      referrerAddresses: record.referrerAddresses,
      friendAddress: address,
    }))
    const message = creditDenial({
      kind: record.kind,
      expiresAt: record.expiresAt,
      now,
      itemSubtotal: subtotal,
      boundEmail: record.email,
      cartEmail,
      requireEmail: Boolean(input.requireEmail),
      priorOrder,
      selfReferralHit: selfHit,
    })
    if (message) return message
  }
  return null
}

export async function enforceCreditCodes(scope: Container, cartId: string, codes: string[] | undefined, requireEmail = false): Promise<string | null> {
  try {
    return await creditCodeMessage(scope, { cartId, codes, requireEmail })
  } catch (error) {
    const logger = scope.resolve(ContainerRegistrationKeys.LOGGER) as Logger
    logger.warn(`[credit-code] ${cartId}: ${(error as Error).message}`)
    if ((codes || []).some((code) => isCreditCode(code))) return MESSAGES.unavailable
    return null
  }
}
