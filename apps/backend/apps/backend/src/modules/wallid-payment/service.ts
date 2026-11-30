import { AbstractPaymentProvider, PaymentActions, PaymentSessionStatus } from "@medusajs/framework/utils"
import type {
  AuthorizePaymentInput, AuthorizePaymentOutput, CancelPaymentInput, CancelPaymentOutput, CapturePaymentInput, CapturePaymentOutput,
  DeletePaymentInput, DeletePaymentOutput, GetPaymentStatusInput, GetPaymentStatusOutput, InitiatePaymentInput, InitiatePaymentOutput,
  ProviderWebhookPayload, RefundPaymentInput, RefundPaymentOutput, RetrievePaymentInput, RetrievePaymentOutput, UpdatePaymentInput,
  UpdatePaymentOutput, WebhookActionResult,
} from "@medusajs/framework/types"
import { assertTestMode, hmacHex, header, rawBody, safeEqual, sessionIdFrom } from "../../lib/payment-safety"

/**
 * Wallid Pay by Bank — official Payment Gateway API
 * (https://wallid.co/pay-by-bank-api, "Wallid Payment Gateway — API Reference"):
 *   Base: {apiBase} default https://payment-api.wallid.co/api/payment-gw/v1
 *   Auth: HTTP Basic (API Key ID + Secret)
 *   POST /create {order_id, amount (minor units), currency, success_url, fail_url, items[]} -> payment_link
 *   GET  /status?apiPaymentId={api_payment_id}
 *   Webhook: JSON { events: [{ order_id, status: SUCCESS|FAILED|EXPIRED, amount (minor), ... }] }
 *            X-Webhook-Signature = "sha256=" + hex HMAC_SHA256(webhookSecret, "{X-Webhook-Timestamp}.{raw body}")
 *            reject if timestamp is more than 5 minutes off.
 * Credentials come only from env (WALLID_KEY_ID / WALLID_KEY_SECRET / WALLID_WEBHOOK_SECRET).
 * Live mode requires ALLOW_LIVE_PAYMENTS=true, same as NiftiPay.
 */
type Options = {
  keyId?: string
  keySecret?: string
  webhookSecret?: string
  apiBaseUrl?: string
  storefrontUrl?: string
  mode?: string
}

const DEFAULT_API_BASE = "https://payment-api.wallid.co/api/payment-gw/v1"
const DEFAULT_STOREFRONT = "https://cackle-defrost-stank.ngrok-free.dev"

class WallidProviderService extends AbstractPaymentProvider<Options> {
  static identifier = "wallid"
  protected options_: Options

  constructor(cradle: Record<string, unknown>, options: Options) {
    super(cradle, options)
    this.options_ = options || {}
  }

  private configured() {
    const o = this.options_
    if (!o.keyId || !o.keySecret) throw new Error("Wallid is not configured (WALLID_KEY_ID / WALLID_KEY_SECRET missing).")
    assertTestMode("Wallid", o.mode)
    const apiBase = (o.apiBaseUrl || DEFAULT_API_BASE).replace(/\/$/, "")
    const auth = "Basic " + Buffer.from(`${o.keyId}:${o.keySecret}`).toString("base64")
    return { ...o, apiBase, auth }
  }

  private headers(extra?: Record<string, string>) {
    const o = this.configured()
    return { Authorization: o.auth, Accept: "application/json", ...extra }
  }

  private async statusOf(apiPaymentId: string) {
    const o = this.configured()
    const r = await fetch(`${o.apiBase}/status?apiPaymentId=${encodeURIComponent(apiPaymentId)}`, { headers: this.headers() })
    if (!r.ok) throw new Error(`Wallid status ${r.status}`)
    const j: any = await r.json().catch(() => ({}))
    return String(j.status ?? j.data?.status ?? "").toUpperCase()
  }

  private toSessionStatus(s: string) {
    if (s === "SUCCESS") return PaymentSessionStatus.CAPTURED
    if (s === "FAILED" || s === "EXPIRED") return PaymentSessionStatus.ERROR
    if (s === "PENDING") return PaymentSessionStatus.PENDING
    return PaymentSessionStatus.REQUIRES_MORE
  }

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const o = this.configured()
    const sessionId = sessionIdFrom(input as any)
    const data = (input.data || {}) as Record<string, any>
    const orderId = sessionId || `orp-wl-${Date.now()}`
    const amountMinor = Math.round(Number(input.amount) * 100)
    if (!(amountMinor > 0)) throw new Error("Wallid: amount must be positive")
    const origin = String(o.storefrontUrl || DEFAULT_STOREFRONT).replace(/\/$/, "")
    const successUrl = data.return_url || `${origin}/checkout/return`
    const failUrl = data.cancel_url || data.return_url || `${origin}/checkout`
    const items = this.items(data, amountMinor, origin)
    const res = await fetch(`${o.apiBase}/create`, {
      method: "POST",
      headers: this.headers({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        order_id: orderId,
        amount: amountMinor,
        currency: String(input.currency_code || "gbp").toUpperCase(),
        success_url: successUrl,
        fail_url: failUrl,
        items,
        description: data.description || "Oxford Research Peptides order",
        customer_email: data.email || undefined,
        country: data.country ? String(data.country).toUpperCase() : "GB",
        locale: "en",
        metadata: { session_id: sessionId || orderId },
      }),
    })
    const text = await res.text()
    if (!res.ok) throw new Error(`Wallid ${res.status}: ${text.slice(0, 300)}`)
    let parsed: any = text
    try { parsed = JSON.parse(text) } catch { /* plain-text error */ }
    const paymentId = parsed?.api_payment_id
    const redirect = parsed?.payment_link
    if (!paymentId || !redirect) throw new Error("Wallid response missing payment_link")
    return {
      id: String(paymentId),
      status: PaymentSessionStatus.REQUIRES_MORE,
      data: { payment_id: String(paymentId), redirect_url: String(redirect), session_id: orderId, mode: o.mode, psp_status: parsed?.status },
    }
  }

  private items(data: Record<string, any>, amountMinor: number, origin: string) {
    const raw = Array.isArray(data.items) ? data.items : []
    const mapped = raw.map((it: any) => ({
      name: String(it.name || it.title || "Item"),
      category: String(it.category || "Research"),
      price_minor: Math.max(0, Math.round(Number(it.price_minor ?? ((it.unit_price ?? it.price ?? 0) * 100)))),
      image_url: String(it.image_url || it.thumbnail || `${origin}/favicon.png`),
      product_url: String(it.product_url || (it.product_handle ? `${origin}/products/${it.product_handle}` : `${origin}/shop`)),
    })).filter((it: any) => it.name)
    if (mapped.length) return mapped
    return [{
      name: String(data.description || "Oxford Research Peptides order"),
      category: "Research",
      price_minor: amountMinor,
      image_url: `${origin}/favicon.png`,
      product_url: `${origin}/shop`,
    }]
  }

  async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const data = (input.data || {}) as Record<string, any>
    const s = data.payment_id ? await this.statusOf(String(data.payment_id)) : ""
    return { status: this.toSessionStatus(s), data: { ...data, psp_status: s } }
  }

  async getPaymentStatus(input: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const data = (input.data || {}) as Record<string, any>
    const s = data.payment_id ? await this.statusOf(String(data.payment_id)).catch(() => "") : ""
    return { status: this.toSessionStatus(s) }
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> { return { data: input.data || {} } }
  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> { return { data: input.data || {} } }
  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> { return { data: input.data || {} } }
  async refundPayment(_input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    throw new Error("Wallid refunds are made from the Wallid merchant portal; record the refund in Medusa afterwards.")
  }
  async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> { return input.data || {} }
  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> { return { data: { ...(input.data || {}), amount: input.amount } } }

  async getWebhookActionAndData(payload: ProviderWebhookPayload["payload"]): Promise<WebhookActionResult> {
    const secret = this.options_.webhookSecret
    if (!secret) return { action: PaymentActions.NOT_SUPPORTED }
    const raw = rawBody(payload as any)
    const ts = header(payload.headers as any, "x-webhook-timestamp")
    const sig = header(payload.headers as any, "x-webhook-signature")
    const tsNum = Number(ts)
    if (!ts || !Number.isFinite(tsNum) || Math.abs(Date.now() / 1000 - tsNum) > 300) return { action: PaymentActions.NOT_SUPPORTED }
    if (!sig || !safeEqual(`sha256=${hmacHex(secret, `${ts}.${raw}`)}`, sig)) return { action: PaymentActions.NOT_SUPPORTED }
    const body: any = typeof payload.data === "object" && payload.data ? payload.data : JSON.parse(raw)
    const events: any[] = Array.isArray(body?.events) ? body.events : (body?.order_id || body?.status ? [body] : [])
    const event = events.find((e) => String(e.status || "").toUpperCase() === "SUCCESS") || events[0]
    if (!event) return { action: PaymentActions.NOT_SUPPORTED }
    const session_id = String(event.order_id ?? event.orderId ?? "")
    const amount = Number(event.amount ?? 0) / 100
    if (!session_id) return { action: PaymentActions.NOT_SUPPORTED }
    const status = String(event.status || "").toUpperCase()
    if (status === "SUCCESS") return { action: PaymentActions.SUCCESSFUL, data: { session_id, amount } }
    if (status === "FAILED" || status === "EXPIRED") return { action: PaymentActions.FAILED, data: { session_id, amount } }
    return { action: PaymentActions.PENDING, data: { session_id, amount } }
  }
}

export default WallidProviderService
