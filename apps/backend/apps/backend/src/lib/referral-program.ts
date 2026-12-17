import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createFixedCreditPromotion, mintUniqueCreditCode } from "./credit-promo"
import {
  MESSAGES,
  REFERRAL_REWARD_DELAY_DAYS,
  addDays,
  addressFingerprint,
  blocksNewCustomer,
  emailKey,
  formatLondonDate,
  isCanceledOrder,
  isPaidOrder,
  isRefundedOrder,
  mintReferralCode,
  monthlyRewardsUsed,
  normalizeEmail,
  normalizePhone,
  normalizePostcode,
  planReward,
  selfReferral,
  termsFor,
  validEmail,
} from "./credit-codes"
import { loadOrder, loadOrdersForEmail, orderAddress, orderCodes, orderSnapshot, referrerContext } from "./credit-guard"
import { sendOnce } from "./email/send"

type Container = { resolve: (key: string) => any }

export class ReferralError extends Error {
  status = 400
}

function service(container: Container) {
  return container.resolve("referral")
}

export async function upsertReferralProfile(container: Container, input: { email?: string | null; customerId?: string | null; phone?: string | null }) {
  const email = normalizeEmail(input.email)
  if (!validEmail(email)) throw new ReferralError(MESSAGES.invalidEmail)
  const phone = normalizePhone(input.phone)
  const referral = service(container)
  const [existing] = await referral.listReferralAccounts({ email }, { take: 1 })
  if (existing) {
    const changes: Record<string, unknown> = { id: existing.id }
    if (input.customerId && existing.customer_id !== input.customerId) changes.customer_id = input.customerId
    if (phone && existing.phone !== phone) changes.phone = phone
    if (!existing.email_key) changes.email_key = emailKey(email)
    if (Object.keys(changes).length > 1) await referral.updateReferralAccounts(changes)
    return { success: true, code: existing.code as string, email, path: `/refer?ref=${encodeURIComponent(existing.code)}` }
  }

  let code = ""
  for (let attempt = 0; attempt < 8 && !code; attempt++) {
    const candidate = mintReferralCode()
    const [found] = await referral.listReferralAccounts({ code: candidate }, { take: 1 })
    if (!found) code = candidate
  }
  if (!code) throw new ReferralError(MESSAGES.unavailable)
  await referral.createReferralAccounts({
    email,
    email_key: emailKey(email),
    customer_id: input.customerId || null,
    code,
    phone,
  })
  return { success: true, code, email, path: `/refer?ref=${encodeURIComponent(code)}` }
}

function redemptionIsOpen(row: any, now: Date): boolean {
  if (!row) return false
  if (row.status === "qualified" || row.status === "rewarded") return true
  if (row.status !== "pending") return false
  if (!row.friend_code_expires_at) return true
  return new Date(row.friend_code_expires_at).getTime() > now.getTime()
}

export async function claimReferralCredit(container: Container, input: { referrerCode?: unknown; email?: unknown; phone?: unknown }) {
  const referrerCode = String(input.referrerCode || "").trim().toUpperCase()
  const email = normalizeEmail(input.email)
  const phone = normalizePhone(input.phone)
  if (!validEmail(email)) throw new ReferralError(MESSAGES.invalidEmail)
  const referral = service(container)
  const [account] = await referral.listReferralAccounts({ code: referrerCode }, { take: 1 })
  if (!account) throw new ReferralError(MESSAGES.unknownReferral)

  const context = await referrerContext(container, account.email, account.phone || null)
  const blocked = selfReferral({
    referrerEmail: account.email,
    friendEmail: email,
    referrerPhones: context.phones,
    friendPhones: phone ? [phone] : [],
  })
  if (blocked) throw new ReferralError(MESSAGES.selfReferral)

  const now = new Date()
  const prior = await referral.listReferralRedemptions({ friend_email_key: emailKey(email) }, { take: 20 })
  const open = (prior || []).find((row: any) => redemptionIsOpen(row, now))
  if (open) {
    if (open.account_id === account.id && open.status === "pending") {
      const expires = new Date(open.friend_code_expires_at)
      return { success: true, code: open.friend_code as string, expires_at: expires.toISOString(), terms: termsFor("friend") }
    }
    throw new ReferralError(MESSAGES.alreadyReferred)
  }

  const friendCode = await mintUniqueCreditCode(container, async (candidate) => {
    const [row] = await referral.listReferralRedemptions({ friend_code: candidate }, { take: 1 })
    return !row
  })
  const expires = addDays(now, 30)
  const promoId = await createFixedCreditPromotion(container, {
    code: friendCode,
    email,
    kind: "friend",
    startsAt: now,
    endsAt: expires,
  })
  const created = await referral.createReferralRedemptions({
    account_id: account.id,
    friend_email: email,
    friend_email_key: emailKey(email),
    friend_phone: phone,
    friend_code: friendCode,
    friend_code_expires_at: expires,
    friend_promo_id: promoId,
    status: "pending",
  })
  const redemptionId = created?.id || friendCode
  await sendOnce(container as any, {
    key: `referral.friend:${redemptionId}`,
    flow: "referral",
    template: "referral.friend",
    email,
    ref_id: redemptionId,
    data: { code: friendCode, terms: termsFor("friend"), expires_at: formatLondonDate(expires) },
  })
  return { success: true, code: friendCode, expires_at: expires.toISOString(), terms: termsFor("friend") }
}

export async function syncReferralOrder(container: Container, orderId: string) {
  const order = await loadOrder(container, orderId)
  if (!order) return
  const codes = orderCodes(order)
  if (!codes.length) return
  const referral = service(container)
  const snap = orderSnapshot(order)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as { info: (message: string) => void; warn: (message: string) => void }

  for (const code of codes) {
    const [row] = await referral.listReferralRedemptions({ friend_code: code }, { take: 1 })
    if (!row) continue
    const canceled = isCanceledOrder(snap)
    const refunded = isRefundedOrder(snap)
    if ((canceled || refunded) && (row.status === "pending" || row.status === "qualified")) {
      await referral.updateReferralRedemptions({
        id: row.id,
        status: "void",
        order_id: order.id,
        rejection_reason: canceled ? "canceled" : "refunded",
      })
      logger.info(`[referral] void ${row.id} ${canceled ? "canceled" : "refunded"}`)
      continue
    }
    if (row.status !== "pending" || !isPaidOrder(snap)) continue

    const [account] = await referral.listReferralAccounts({ id: row.account_id }, { take: 1 })
    const context = account ? await referrerContext(container, account.email, account.phone || null) : { phones: [], addresses: [] }
    const friendEmail = order.email || row.friend_email
    const blocked = account ? selfReferral({
      referrerEmail: account.email,
      friendEmail,
      referrerPhones: context.phones,
      friendPhones: [order.shipping_address?.phone, row.friend_phone].filter(Boolean),
      referrerAddresses: context.addresses,
      friendAddress: orderAddress(order),
    }) : "email"
    const sameMailbox = emailKey(friendEmail) === emailKey(row.friend_email)
    const history = await loadOrdersForEmail(container, friendEmail)
    const prior = history.some((other) => other.id !== order.id && blocksNewCustomer(orderSnapshot(other)))
    if (blocked || !sameMailbox || prior) {
      await referral.updateReferralRedemptions({
        id: row.id,
        status: "rejected",
        order_id: order.id,
        rejection_reason: blocked ? `self_${blocked}` : !sameMailbox ? "email_mismatch" : "not_new_customer",
      })
      logger.info(`[referral] rejected ${row.id}`)
      continue
    }

    const orderedAt = order.created_at ? new Date(order.created_at) : new Date()
    const address = orderAddress(order)
    await referral.updateReferralRedemptions({
      id: row.id,
      status: "qualified",
      order_id: order.id,
      ordered_at: orderedAt,
      reward_due_at: addDays(orderedAt, REFERRAL_REWARD_DELAY_DAYS),
      shipping_postcode: normalizePostcode(address.postcode) || null,
      shipping_fingerprint: addressFingerprint(address.line1, address.postcode),
    })
    logger.info(`[referral] qualified ${row.id} order ${order.id}`)
  }
}

async function rewardsThisMonth(referral: any, accountId: string, now: Date): Promise<number> {
  const rows = await referral.listReferralRedemptions({ account_id: accountId, status: "rewarded" }, { take: 100 })
  return monthlyRewardsUsed((rows || []).map((row: any) => row.reward_issued_at), now)
}

export async function issueDueReferralRewards(container: Container, now = new Date()) {
  const referral = service(container)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as { info: (message: string) => void; warn: (message: string) => void }
  const qualified = await referral.listReferralRedemptions({ status: "qualified" }, { take: 500 })
  const due = (qualified || [])
    .filter((row: any) => !row.reward_code && row.reward_due_at && new Date(row.reward_due_at).getTime() <= now.getTime())
    .sort((a: any, b: any) => +new Date(a.reward_due_at) - +new Date(b.reward_due_at))
  const counted = new Map<string, number>()
  const summary = { issued: 0, voided: 0, capped: 0 }

  for (const row of due) {
    const order = row.order_id ? await loadOrder(container, row.order_id) : null
    const snap = order ? orderSnapshot(order) : null
    const canceled = !snap || isCanceledOrder(snap)
    const refunded = Boolean(snap && isRefundedOrder(snap))
    if (!counted.has(row.account_id)) counted.set(row.account_id, await rewardsThisMonth(referral, row.account_id, now))
    const decision = planReward({
      now,
      orderedAt: row.ordered_at || row.reward_due_at,
      rewardDueAt: row.reward_due_at,
      canceled,
      refunded,
      rewardsThisMonth: counted.get(row.account_id) || 0,
    })
    if (decision === "wait") continue
    if (decision === "void") {
      await referral.updateReferralRedemptions({ id: row.id, status: "void", rejection_reason: canceled ? "canceled" : "refunded" })
      summary.voided += 1
      continue
    }
    if (decision === "capped") {
      await referral.updateReferralRedemptions({ id: row.id, status: "capped", rejection_reason: "monthly_cap" })
      summary.capped += 1
      continue
    }

    const [account] = await referral.listReferralAccounts({ id: row.account_id }, { take: 1 })
    if (!account?.email) continue
    const rewardCode = await mintUniqueCreditCode(container, async (candidate) => {
      const [found] = await referral.listReferralRedemptions({ reward_code: candidate }, { take: 1 })
      return !found
    })
    const expires = addDays(now, 30)
    const promoId = await createFixedCreditPromotion(container, {
      code: rewardCode,
      email: account.email,
      kind: "reward",
      startsAt: now,
      endsAt: expires,
    })
    const issuedAt = new Date()
    await referral.updateReferralRedemptions({
      id: row.id,
      status: "rewarded",
      reward_code: rewardCode,
      reward_expires_at: expires,
      reward_promo_id: promoId,
      reward_issued_at: issuedAt,
    })
    counted.set(row.account_id, (counted.get(row.account_id) || 0) + 1)
    await sendReward(container, row.id, account.email, rewardCode, expires)
    summary.issued += 1
  }

  const recent = await referral.listReferralRedemptions({ status: "rewarded" }, { take: 50 })
  for (const row of recent || []) {
    if (!row.reward_code || !row.reward_issued_at) continue
    if (now.getTime() - new Date(row.reward_issued_at).getTime() > 3 * 24 * 60 * 60 * 1000) continue
    const [account] = await referral.listReferralAccounts({ id: row.account_id }, { take: 1 })
    if (!account?.email) continue
    await sendReward(container, row.id, account.email, row.reward_code, new Date(row.reward_expires_at || addDays(now, 30)))
  }

  if (summary.issued || summary.voided || summary.capped) logger.info(`[referral] rewards ${JSON.stringify(summary)}`)
  return summary
}

async function sendReward(container: Container, redemptionId: string, email: string, code: string, expires: Date) {
  await sendOnce(container as any, {
    key: `referral.reward:${redemptionId}`,
    flow: "referral",
    template: "referral.reward",
    email,
    ref_id: redemptionId,
    optOutOnly: true,
    data: { code, terms: termsFor("reward"), expires_at: formatLondonDate(expires) },
  })
}
