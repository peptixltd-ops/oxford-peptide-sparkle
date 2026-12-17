import { randomBytes } from "crypto"
import { AbstractPaymentProvider, PaymentActions, PaymentSessionStatus } from "@medusajs/framework/utils"
import type {
  AuthorizePaymentInput, AuthorizePaymentOutput, CancelPaymentInput, CancelPaymentOutput, CapturePaymentInput, CapturePaymentOutput,
  DeletePaymentInput, DeletePaymentOutput, GetPaymentStatusInput, GetPaymentStatusOutput, InitiatePaymentInput, InitiatePaymentOutput,
  ProviderWebhookPayload, RefundPaymentInput, RefundPaymentOutput, RetrievePaymentInput, RetrievePaymentOutput, UpdatePaymentInput,
  UpdatePaymentOutput, WebhookActionResult,
} from "@medusajs/framework/types"
import { assertTestMode, hmacHex, sessionIdFrom } from "../../lib/payment-safety"

/**
 * Card checkout (Square, via the payments site) — embedded card box, no redirect to a third party.
 *   Every server call is a JSON POST to {paySite}/wp-json/maef/v1{path} with a `timestamp` field and the
 *   header X-MAEF-Signature = hex HMAC_SHA256(secret, raw body).
 *   POST /embed-session {jti, total, subtotal, shipping, shipping_label, cart[], wc_order_id, utm_params} -> { session_token }
 *     (sum of cart line_total_cents + shipping pence must equal total pence; a session lives 10 minutes)
 *   POST /embed-status  {session_token} -> { paid, status, amount, transId, refunds[] }   (the only source of truth)
 *   POST /embed-refund  {idempotency_key, session_token, amount_cents?, reason}
 *   Card box: GET {paySite}/secure-card/?t={exp}.{hex HMAC_SHA256(secret, "maef-sq-frame|" + exp)} in an iframe,
 *     driven with postMessage (maef-init / maef-charge, answers maef-result). The storefront renders it on /checkout/card.
 * Amounts: pounds everywhere except the *_cents fields (pence). Credentials come only from env (AE_PAY_SECRET / AE_PAY_SITE).
 * Live mode requires ALLOW_LIVE_PAYMENTS=true, same as the other providers.
 */
type Options = { secret?: string; paySite?: string; storefrontUrl?: string; mode?: string }

type ContractLine = { name: string; sku: string; quantity: number; unit_cents: number; line_total_cents: number }
type SessionData = {
  session_token: string
  frame_url: string
  pay_origin: string
  redirect_url: string
  amount: number            // pounds
  amount_cents: number
  currency: string
  session_id: string        // Medusa payment session id
  order_ref: string
  created_at: number        // unix seconds
  expires_at: number        // unix seconds
  contract: { cart: ContractLine[]; shipping: number; shipping_label: string }
  mode?: string
  psp_status?: string
  trans_id?: string
  paid_amount?: number
}

const SESSION_TTL_SEC = 600
const FRAME_TICKET_TTL_SEC = 3 * 60 * 60
const PAID = new Set(["paid", "refunded", "partially_refunded"])
const DECLINED = new Set(["declined", "failed", "expired", "cancelled", "canceled"])
const HOLD = new Set(["review", "pending", "charging"])

const pence = (pounds: unknown) => Math.round(Number(pounds || 0) * 100)
const pounds = (p: number) => Math.round(p) / 100

class CardCheckoutProviderService extends AbstractPaymentProvider<Options> {
  static identifier = "squarecard"
  protected options_: Options

  constructor(cradle: Record<string, unknown>, options: Options) {
    super(cradle, options)
    this.options_ = options || {}
  }

  static validateOptions(_options: Record<string, unknown>) { /* reported at runtime as "not configured" */ }

  private configured() {
    const o = this.options_
    if (!o.secret || !o.paySite) throw new Error("Card checkout is not configured (AE_PAY_SECRET / AE_PAY_SITE missing).")
    if (!/^[0-9a-f]{64}$/i.test(o.secret)) throw new Error("Card checkout: AE_PAY_SECRET must be 64 hex characters.")
    assertTestMode("Card checkout", o.mode)
    const paySite = o.paySite.replace(/\/$/, "")
    return { ...o, secret: o.secret, paySite }
  }

  /** Signed POST to the payments site. Signs the exact bytes sent. */
  private async call<T = any>(path: string, body: Record<string, unknown>): Promise<{ http: number; ok: boolean; data: T }> {
    const o = this.configured()
    const raw = JSON.stringify({ ...body, timestamp: Math.floor(Date.now() / 1000) })
    const res = await fetch(`${o.paySite}/wp-json/maef/v1${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-MAEF-Signature": hmacHex(o.secret, raw) },
      body: raw,
    })
    const text = await res.text()
    let data: any = {}
    try { data = text ? JSON.parse(text) : {} } catch { data = { raw: text.slice(0, 300) } }
    return { http: res.status, ok: res.ok, data }
  }

  private frameUrl() {
    const o = this.configured()
    const exp = Math.floor(Date.now() / 1000) + FRAME_TICKET_TTL_SEC
    const mac = hmacHex(o.secret, `maef-sq-frame|${exp}`)
    return `${o.paySite}/secure-card/?t=${encodeURIComponent(`${exp}.${mac}`)}`
  }

  private static jti() {
    return randomBytes(16).toString("hex") // 32 alnum chars
  }

  /** Lines + shipping must equal the total to the penny; any rounding residue becomes an adjustment line. */
  private static contract(data: Record<string, any>, totalCents: number) {
    const rawLines: any[] = Array.isArray(data.cart) ? data.cart : Array.isArray(data.items) ? data.items : []
    const cart: ContractLine[] = rawLines.map((l) => {
      const quantity = Math.max(1, Math.round(Number(l.quantity ?? 1)))
      const unit = Number.isFinite(Number(l.unit_cents)) ? Math.round(Number(l.unit_cents)) : pence(l.unit_price ?? l.price ?? 0)
      const lineTotal = Number.isFinite(Number(l.line_total_cents)) ? Math.round(Number(l.line_total_cents)) : unit * quantity
      return { name: String(l.name || l.title || "Item").slice(0, 120), sku: String(l.sku || l.variant_sku || l.product_handle || "").slice(0, 64), quantity, unit_cents: unit, line_total_cents: lineTotal }
    }).filter((l) => l.name)
    const shippingCents = pence(data.shipping ?? data.shipping_total ?? 0)
    if (!cart.length) {
      cart.push({ name: String(data.description || "Order"), sku: "ORDER", quantity: 1, unit_cents: totalCents - shippingCents, line_total_cents: totalCents - shippingCents })
    }
    const sum = cart.reduce((s, l) => s + l.line_total_cents, 0)
    const residue = totalCents - shippingCents - sum
    if (residue !== 0) cart.push({ name: residue < 0 ? "Discount" : "Adjustment", sku: residue < 0 ? "DISCOUNT" : "ADJUSTMENT", quantity: 1, unit_cents: residue, line_total_cents: residue })
    return { cart, shipping: pounds(shippingCents), shipping_label: String(data.shipping_label || "Shipping").slice(0, 60) }
  }

  private async mint(input: { amount: unknown; currency_code?: string; data?: Record<string, unknown>; sessionId: string }): Promise<SessionData> {
    const o = this.configured()
    const data = (input.data || {}) as Record<string, any>
    const currency = String(input.currency_code || "gbp").toLowerCase()
    if (currency !== "gbp") throw new Error(`Card checkout charges in GBP only (cart is ${currency.toUpperCase()}).`)
    const totalCents = pence(input.amount)
    if (!(totalCents > 0)) throw new Error("Card checkout: amount must be positive.")
    const contract = CardCheckoutProviderService.contract(data, totalCents)
    const orderRef = String(data.order_ref || data.cart_id || input.sessionId || "")
    const r = await this.call<{ session_token?: string; code?: string; message?: string }>("/embed-session", {
      jti: CardCheckoutProviderService.jti(),
      total: pounds(totalCents),
      subtotal: pounds(totalCents - pence(contract.shipping)),
      shipping: contract.shipping,
      shipping_label: contract.shipping_label,
      cart: contract.cart,
      wc_order_id: 0,
      utm_params: { child_order_ref: orderRef },
    })
    if (!r.ok || !r.data?.session_token) {
      const code = String(r.data?.code || "")
      if (r.http === 423) throw new Error("Card payments are unavailable right now. Please choose another payment method or try again later.")
      throw new Error(`Card checkout: payment site answered HTTP ${r.http}${code ? ` ${code}` : ""}${r.data?.message ? `: ${String(r.data.message).slice(0, 200)}` : ""}`)
    }
    const now = Math.floor(Date.now() / 1000)
    const storefront = String(data.storefront_url || o.storefrontUrl || "").replace(/\/$/, "")
    const redirect = data.card_url ? String(data.card_url) : `${storefront}/checkout/card?cart=${encodeURIComponent(orderRef)}`
    return {
      session_token: String(r.data.session_token),
      frame_url: this.frameUrl(),
      pay_origin: o.paySite,
      redirect_url: redirect,
      amount: pounds(totalCents),
      amount_cents: totalCents,
      currency,
      session_id: input.sessionId,
      order_ref: orderRef,
      created_at: now,
      expires_at: now + SESSION_TTL_SEC,
      contract,
      mode: o.mode,
    }
  }

  private async status(token: string) {
    const r = await this.call<{ paid?: boolean; status?: string; amount?: number; transId?: string }>("/embed-status", { session_token: token })
    if (!r.ok) throw new Error(`Card checkout: status call failed (HTTP ${r.http})`)
    return { paid: Boolean(r.data?.paid), status: String(r.data?.status || "unknown").toLowerCase(), amount: Number(r.data?.amount ?? 0), transId: String(r.data?.transId || "") }
  }

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const sessionId = sessionIdFrom(input as any) || `orp-sq-${Date.now()}`
    const s = await this.mint({ amount: input.amount, currency_code: input.currency_code, data: input.data as Record<string, unknown>, sessionId })
    return { id: s.session_token, status: PaymentSessionStatus.REQUIRES_MORE, data: s as unknown as Record<string, unknown> }
  }

  /** The cart total changed: a session is for one exact amount, so mint a new one (the frame ticket stays valid). */
  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const data = (input.data || {}) as unknown as SessionData
    const totalCents = pence(input.amount)
    const fresh = (input.data as Record<string, any>) || {}
    if (data.session_token && data.amount_cents === totalCents && data.expires_at > Math.floor(Date.now() / 1000) + 30) {
      return { data: { ...(input.data || {}) } }
    }
    const merged = { ...fresh, cart: fresh.cart ?? data.contract?.cart, shipping: fresh.shipping ?? data.contract?.shipping, shipping_label: fresh.shipping_label ?? data.contract?.shipping_label, order_ref: fresh.order_ref ?? data.order_ref, card_url: fresh.card_url ?? data.redirect_url }
    const s = await this.mint({ amount: input.amount, currency_code: input.currency_code, data: merged, sessionId: data.session_id || sessionIdFrom(input as any) })
    return { data: s as unknown as Record<string, unknown> }
  }

  /** Called by cart completion. Authorised only when the payments site says paid for the exact amount. */
  async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const data = (input.data || {}) as unknown as SessionData
    if (!data.session_token) return { status: PaymentSessionStatus.ERROR, data: { ...(input.data || {}) } }
    const s = await this.status(data.session_token)
    const out = { ...(input.data || {}), psp_status: s.status, trans_id: s.transId || undefined, paid_amount: s.amount }
    if (s.paid && PAID.has(s.status)) {
      if (pence(s.amount) !== Number(data.amount_cents)) {
        return { status: PaymentSessionStatus.ERROR, data: { ...out, error: `paid amount ${s.amount} does not match session amount ${data.amount}` } }
      }
      return { status: PaymentSessionStatus.CAPTURED, data: out }
    }
    if (DECLINED.has(s.status)) return { status: PaymentSessionStatus.ERROR, data: out }
    if (HOLD.has(s.status)) return { status: PaymentSessionStatus.REQUIRES_MORE, data: out }
    return { status: PaymentSessionStatus.REQUIRES_MORE, data: out }
  }

  async getPaymentStatus(input: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const data = (input.data || {}) as unknown as SessionData
    const s = data.session_token ? await this.status(data.session_token).catch(() => null) : null
    if (!s) return { status: PaymentSessionStatus.PENDING }
    if (s.paid && PAID.has(s.status)) return { status: PaymentSessionStatus.CAPTURED }
    if (DECLINED.has(s.status)) return { status: PaymentSessionStatus.ERROR }
    return { status: PaymentSessionStatus.PENDING }
  }

  async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    const data = (input.data || {}) as unknown as SessionData
    const s = data.session_token ? await this.status(data.session_token).catch(() => null) : null
    return { data: s ? { ...(input.data || {}), psp_status: s.status, trans_id: s.transId || undefined, paid_amount: s.amount } : (input.data || {}) }
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> { return { data: input.data || {} } } // charged at payment time
  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> { return { data: input.data || {} } }    // an unpaid session expires on its own
  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> { return { data: input.data || {} } }

  /** Admin refund in Medusa -> refund on the payments site (full when the amount equals what was charged). */
  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const data = (input.data || {}) as unknown as SessionData
    if (!data.session_token) throw new Error("Card checkout: no session on this payment.")
    const amountCents = pence(input.amount)
    if (!(amountCents > 0)) throw new Error("Card checkout: refund amount must be positive.")
    const key = `orp-${data.session_id || data.session_token}-${Date.now()}`.replace(/[^A-Za-z0-9._:-]/g, "").slice(0, 80)
    const body: Record<string, unknown> = { idempotency_key: key, session_token: data.session_token, reason: "Refund from the store admin" }
    if (amountCents !== Number(data.amount_cents)) body.amount_cents = amountCents
    const r = await this.call<{ code?: string; message?: string; refund_id?: string; status?: string }>("/embed-refund", body)
    if (!r.ok) throw new Error(`Card checkout refund failed (HTTP ${r.http}${r.data?.code ? ` ${r.data.code}` : ""}${r.data?.message ? `: ${String(r.data.message).slice(0, 200)}` : ""})`)
    const refunds = Array.isArray((input.data as any)?.refunds) ? (input.data as any).refunds : []
    return { data: { ...(input.data || {}), refunds: [...refunds, { amount_cents: amountCents, key, result: r.data, at: new Date().toISOString() }] } }
  }

  /** There is no "paid" webhook on this rail: the server asks /embed-status. Nothing to act on here. */
  async getWebhookActionAndData(_payload: ProviderWebhookPayload["payload"]): Promise<WebhookActionResult> {
    return { action: PaymentActions.NOT_SUPPORTED }
  }
}

export default CardCheckoutProviderService
