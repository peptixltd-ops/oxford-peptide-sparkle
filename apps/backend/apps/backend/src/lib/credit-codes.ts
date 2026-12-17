import { randomBytes } from "node:crypto"

/** Amounts are in major currency units, matching this store's GBP prices. */
export const WELCOME_AMOUNT = 5
export const WELCOME_MIN_SPEND = 30
export const WELCOME_EXPIRY_DAYS = 30
export const REFERRAL_AMOUNT = 10
export const REFERRAL_MIN_SPEND = 50
export const FRIEND_EXPIRY_DAYS = 30
export const REWARD_EXPIRY_DAYS = 90
export const CREDIT_AMOUNT = WELCOME_AMOUNT
export const CREDIT_MIN_SPEND = WELCOME_MIN_SPEND
export const CREDIT_EXPIRY_DAYS = WELCOME_EXPIRY_DAYS
export const REFERRAL_REWARD_DELAY_DAYS = 14
export const REFERRAL_MONTHLY_CAP = 10
export const CREDIT_PREFIX = "OXF5-"
export const REFERRAL_CODE_PREFIX = "ORPR-"

export const CREDIT_CODE_RE = /^OXF5-[A-Z0-9]{8}$/
export const REFERRAL_CODE_RE = /^ORPR-[A-Z0-9]{6}$/
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const WELCOME_TERMS =
  "£5 off your first order of £30 or more, before delivery. Single use. Valid for 30 days. It cannot be combined with another discount code."
export const FRIEND_TERMS =
  "£10 off your first order of £50 or more, before delivery. For new customers only. Single use. Valid for 30 days. It cannot be combined with another discount code."
export const REWARD_TERMS =
  "£10 off an order of £50 or more, before delivery. Single use. Valid for 90 days. It cannot be combined with another discount code."

export const MESSAGES = {
  minSpend: "This code needs an order of £30 or more before delivery.",
  referralMinSpend: "This code needs an order of £50 or more before delivery.",
  expired: "This code has expired.",
  firstOrder: "This code is for a first order only.",
  newCustomer: "This referral code is for new customers only.",
  selfReferral: "This referral code can't be used with these details.",
  emailMismatch: "This code can only be used with the email it was issued to.",
  invalidEmail: "Please enter a valid email address.",
  unknownReferral: "That referral code was not recognised.",
  alreadyReferred: "This email already has a referral credit.",
  unavailable: "This code can't be used right now. Please try again.",
  unknownCode: "This code can't be used.",
} as const

export type CreditKind = "welcome" | "friend" | "reward"

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const PAID = new Set(["captured", "partially_captured", "authorized", "partially_authorized", "completed"])

export function isCreditCode(code: unknown): boolean {
  return CREDIT_CODE_RE.test(String(code || "").trim().toUpperCase())
}

export function isReferralCode(code: unknown): boolean {
  return REFERRAL_CODE_RE.test(String(code || "").trim().toUpperCase())
}

export function mintSuffix(length: number, random: (size: number) => Uint8Array = randomBytes): string {
  const buf = random(length)
  let out = ""
  for (let i = 0; i < length; i++) out += ALPHABET[buf[i] % ALPHABET.length]
  return out
}

export function mintCreditCode(random?: (size: number) => Uint8Array): string {
  return `${CREDIT_PREFIX}${mintSuffix(8, random)}`
}

export function mintReferralCode(random?: (size: number) => Uint8Array): string {
  return `${REFERRAL_CODE_PREFIX}${mintSuffix(6, random)}`
}

export function normalizeEmail(value: unknown): string {
  return String(value || "").trim().toLowerCase()
}

/** Compares mailboxes, so plus-addressing cannot bypass a self-referral check. */
export function emailKey(value: unknown): string {
  const email = normalizeEmail(value)
  const at = email.lastIndexOf("@")
  if (at <= 0) return email
  return `${email.slice(0, at).split("+")[0]}@${email.slice(at + 1)}`
}

export function validEmail(value: unknown): boolean {
  const email = normalizeEmail(value)
  return EMAIL_RE.test(email) && email.length <= 255
}

export function normalizePhone(value: unknown): string | null {
  const raw = String(value || "").trim()
  if (!raw) return null
  let compact = raw.replace(/[^\d+]/g, "")
  if (compact.startsWith("00")) compact = `+${compact.slice(2)}`
  if (compact.startsWith("+")) {
    let body = compact.slice(1).replace(/\D/g, "")
    if (body.startsWith("440")) body = `44${body.slice(3)}`
    return body.length >= 8 ? `+${body}` : null
  }
  const digits = compact.replace(/\D/g, "")
  if (!digits) return null
  if (digits.startsWith("44") && digits.length >= 11) return `+${digits}`
  if (digits.startsWith("0") && digits.length >= 10 && digits.length <= 12) return `+44${digits.slice(1)}`
  if (digits.length >= 8) return `+${digits}`
  return null
}

export function phonesMatch(a: unknown, b: unknown): boolean {
  const left = normalizePhone(a)
  const right = normalizePhone(b)
  return Boolean(left && right && left === right)
}

export function normalizePostcode(value: unknown): string {
  return String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "")
}

export function normalizeAddressLine(value: unknown): string {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "")
}

export function addressFingerprint(line1: unknown, postcode: unknown): string | null {
  const line = normalizeAddressLine(line1)
  const post = normalizePostcode(postcode)
  if (!line || !post) return null
  return `${post}|${line}`
}

export type AddressLike = { line1?: unknown; postcode?: unknown }

export function addressesMatch(a: AddressLike, b: AddressLike): boolean {
  const left = addressFingerprint(a.line1, a.postcode)
  const right = addressFingerprint(b.line1, b.postcode)
  return Boolean(left && right && left === right)
}

export function addDays(from: Date, days: number): Date {
  return new Date(from.getTime() + days * 24 * 60 * 60 * 1000)
}

export function formatLondonDate(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", day: "numeric", month: "long", year: "numeric" }).format(value)
}

export function londonMonthKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit" }).formatToParts(date)
  const year = parts.find((part) => part.type === "year")?.value || "0000"
  const month = parts.find((part) => part.type === "month")?.value || "00"
  return `${year}-${month}`
}

export function monthlyRewardsUsed(issuedAt: Array<Date | string | null | undefined>, now: Date): number {
  const key = londonMonthKey(now)
  return issuedAt.filter((value) => value && londonMonthKey(new Date(value)) === key).length
}

export function capReached(count: number): boolean {
  return count >= REFERRAL_MONTHLY_CAP
}

export type WelcomeRow = {
  code?: string | null
  welcome_code?: string | null
}

export function existingWelcomeCode(row: WelcomeRow | null | undefined): string | null {
  if (!row) return null
  const welcome = String(row.welcome_code || "").trim()
  if (welcome) return welcome
  const legacy = String(row.code || "").trim()
  return legacy || null
}

export function shouldMintWelcome(row: WelcomeRow | null | undefined, source: string): boolean {
  if (source === "checkout") return false
  return !existingWelcomeCode(row)
}

export function parseConsent(value: unknown): boolean {
  return value === true || value === "true" || value === 1 || value === "1" || value === "on"
}

export function planNewsletter(input: {
  existing: WelcomeRow | null
  source: string
  smsConsent: boolean
  phone: string | null
}): { mint: boolean; sendWelcome: boolean; smsConsent: boolean; error?: string } {
  const source = input.source === "checkout" || input.source === "popup" || input.source === "footer" ? input.source : "footer"
  const mint = shouldMintWelcome(input.existing, source)
  return { mint, sendWelcome: mint, smsConsent: input.smsConsent }
}

export function termsFor(kind: CreditKind): string {
  if (kind === "friend") return FRIEND_TERMS
  if (kind === "reward") return REWARD_TERMS
  return WELCOME_TERMS
}

export function creditAmount(kind: CreditKind): number {
  return kind === "welcome" ? WELCOME_AMOUNT : REFERRAL_AMOUNT
}

export function creditMinSpend(kind: CreditKind): number {
  return kind === "welcome" ? WELCOME_MIN_SPEND : REFERRAL_MIN_SPEND
}

export function creditExpiryDays(kind: CreditKind): number {
  if (kind === "reward") return REWARD_EXPIRY_DAYS
  if (kind === "friend") return FRIEND_EXPIRY_DAYS
  return WELCOME_EXPIRY_DAYS
}

export function referralInviteLink(origin: string, code: string): string {
  return `${origin.replace(/\/$/, "")}/refer?ref=${encodeURIComponent(code)}`
}

export function referralShareText(link: string): string {
  return `Give £10, get £10 at Oxford Research Peptides. A new customer gets £10 off a first order of £50 or more. You get £10 off 14 days after their paid order. ${link} Research use only.`
}

export function referralEmailKey(orderId: string): string {
  return `referral.invite:${orderId}`
}

export function referralSmsKey(orderId: string): string {
  return `referral.sms:${orderId}`
}

export type PostPurchaseChannel = "send" | "skip_no_email" | "skip_no_phone" | "skip_consent" | "skip_suppressed" | "skip_duplicate" | "skip_not_configured"

export function planPostPurchaseReferral(input: {
  email?: string | null
  phone?: string | null
  emailConsent: boolean
  suppressed: boolean
  smsConsent: boolean
  alreadyEmailed: boolean
  alreadyTexted: boolean
  birdConfigured: boolean
}): { email: PostPurchaseChannel; sms: PostPurchaseChannel } {
  let email: PostPurchaseChannel = "send"
  if (!normalizeEmail(input.email)) email = "skip_no_email"
  else if (input.alreadyEmailed) email = "skip_duplicate"
  else if (input.suppressed) email = "skip_suppressed"
  else if (!input.emailConsent) email = "skip_consent"

  let sms: PostPurchaseChannel = "send"
  if (input.alreadyTexted) sms = "skip_duplicate"
  else if (!input.phone) sms = "skip_no_phone"
  else if (!input.smsConsent) sms = "skip_consent"
  else if (!input.birdConfigured) sms = "skip_not_configured"
  return { email, sms }
}

export function goodsSubtotal(input: { itemSubtotal?: unknown; items?: Array<{ unit_price?: unknown; quantity?: unknown }> }): number {
  const fromItems = (input.items || []).reduce((sum, item) => sum + Number(item.unit_price || 0) * Number(item.quantity || 0), 0)
  if (input.itemSubtotal != null && input.itemSubtotal !== "") {
    const amount = Number(input.itemSubtotal)
    if (Number.isFinite(amount) && (amount > 0 || fromItems <= 0)) return amount
  }
  return fromItems
}

export function spendAllowsCredit(itemSubtotal: number, minimum = CREDIT_MIN_SPEND): boolean {
  return Number(itemSubtotal) + 1e-9 >= minimum
}

export function codeExpired(expiresAt: Date | string | null | undefined, now: Date): boolean {
  if (!expiresAt) return false
  const time = new Date(expiresAt).getTime()
  return Number.isFinite(time) && time <= now.getTime()
}

export type OrderSnapshot = {
  id?: string
  status?: string | null
  payment_status?: string | null
  canceled_at?: Date | string | null
  refunded?: boolean
  paid?: boolean
}

export function isCanceledOrder(order: OrderSnapshot): boolean {
  return Boolean(order.canceled_at) || String(order.status || "").toLowerCase() === "canceled" || String(order.status || "").toLowerCase() === "cancelled"
}

export function isRefundedOrder(order: OrderSnapshot): boolean {
  if (order.refunded) return true
  const status = String(order.payment_status || "").toLowerCase()
  return status === "refunded" || status === "partially_refunded"
}

export function isPaidOrder(order: OrderSnapshot): boolean {
  if (isCanceledOrder(order) || isRefundedOrder(order)) return false
  if (order.paid === true) return true
  if (order.paid === false) return false
  return PAID.has(String(order.payment_status || "").toLowerCase())
}

/** A cancelled order does not make someone an existing customer. A refunded one does. */
export function blocksNewCustomer(order: OrderSnapshot): boolean {
  if (isCanceledOrder(order)) return false
  return isPaidOrder(order) || isRefundedOrder(order)
}

export function hasPriorOrder(orders: OrderSnapshot[], exceptId?: string): boolean {
  return orders.some((order) => order.id !== exceptId && blocksNewCustomer(order))
}

export type RewardDecision = "wait" | "issue" | "void" | "capped"

export function planReward(input: {
  now: Date
  orderedAt: Date | string
  rewardDueAt?: Date | string | null
  canceled: boolean
  refunded: boolean
  rewardsThisMonth: number
  alreadyIssued?: boolean
}): RewardDecision {
  if (input.alreadyIssued) return "wait"
  if (input.canceled || input.refunded) return "void"
  const due = input.rewardDueAt ? new Date(input.rewardDueAt) : addDays(new Date(input.orderedAt), REFERRAL_REWARD_DELAY_DAYS)
  if (input.now.getTime() < due.getTime()) return "wait"
  if (capReached(input.rewardsThisMonth)) return "capped"
  return "issue"
}

export function selfReferral(input: {
  referrerEmail: string
  friendEmail: string
  referrerPhones?: unknown[]
  friendPhones?: unknown[]
  referrerAddresses?: AddressLike[]
  friendAddress?: AddressLike | null
}): "email" | "phone" | "address" | null {
  if (emailKey(input.referrerEmail) && emailKey(input.referrerEmail) === emailKey(input.friendEmail)) return "email"
  const friendPhones = input.friendPhones || []
  for (const phone of input.referrerPhones || []) {
    if (friendPhones.some((other) => phonesMatch(phone, other))) return "phone"
  }
  if (input.friendAddress) {
    for (const address of input.referrerAddresses || []) {
      if (addressesMatch(address, input.friendAddress)) return "address"
    }
  }
  return null
}

export function creditDenial(input: {
  kind: CreditKind
  expiresAt: Date | string | null
  now: Date
  itemSubtotal: number
  boundEmail: string
  cartEmail: string | null
  requireEmail: boolean
  priorOrder: boolean
  selfReferralHit: boolean
}): string | null {
  if (codeExpired(input.expiresAt, input.now)) return MESSAGES.expired
  if (!spendAllowsCredit(input.itemSubtotal, creditMinSpend(input.kind))) {
    return input.kind === "welcome" ? MESSAGES.minSpend : MESSAGES.referralMinSpend
  }
  const cartEmail = input.cartEmail ? emailKey(input.cartEmail) : ""
  if (input.requireEmail && !cartEmail) return MESSAGES.emailMismatch
  if (cartEmail && input.boundEmail && cartEmail !== emailKey(input.boundEmail)) return MESSAGES.emailMismatch
  if (input.kind !== "reward" && input.priorOrder && (cartEmail || input.requireEmail)) {
    return input.kind === "friend" ? MESSAGES.newCustomer : MESSAGES.firstOrder
  }
  if (input.kind === "friend" && input.selfReferralHit) return MESSAGES.selfReferral
  return null
}
