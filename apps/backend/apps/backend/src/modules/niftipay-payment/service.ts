import { AbstractPaymentProvider, PaymentActions, PaymentSessionStatus } from "@medusajs/framework/utils"
import type {
  AuthorizePaymentInput, AuthorizePaymentOutput, CancelPaymentInput, CancelPaymentOutput, CapturePaymentInput, CapturePaymentOutput,
  DeletePaymentInput, DeletePaymentOutput, GetPaymentStatusInput, GetPaymentStatusOutput, InitiatePaymentInput, InitiatePaymentOutput,
  ProviderWebhookPayload, RefundPaymentInput, RefundPaymentOutput, RetrievePaymentInput, RetrievePaymentOutput, UpdatePaymentInput,
  UpdatePaymentOutput, WebhookActionResult,
} from "@medusajs/framework/types"
import { assertTestMode, hmacHex, header, rawBody, safeEqual, sessionIdFrom } from "../../lib/payment-safety"

/**
 * NiftiPay (card / Apple Pay / Google Pay) — hosted payment page.
 * Mirrors the live site's src/routes/api/public/niftipay-checkout.ts + niftipay/webhook.ts:
 *   POST {baseUrl}/api/fiat/orders  (x-api-key, Idempotency-Key) -> { payUrl, id }
 *   GET  {baseUrl}/api/fiat/orders/{id}                          -> { order: { status, merchantReference } }
 *   Webhook: x-timestamp + x-signature = "v1=" + HMAC_SHA256(secret, `${ts}.${raw}`)
 * Credentials come only from env (NIFTIPAY_*). Staging refuses live mode.
 */
type Options = { apiKey?: string; integrationId?: string; webhookSecret?: string; baseUrl?: string; mode?: string; storefrontUrl?: string }

const PAID = new Set(["paid", "completed", "order.paid", "order.completed"])
const FAILED = new Set(["cancelled", "canceled", "failed", "expired", "order.failed", "order.cancelled", "order.expired"])
const REF_PREFIX = "ORP-STG-"

class NiftiPayProviderService extends AbstractPaymentProvider<Options> {
  static identifier = "niftipay"
  protected options_: Options

  constructor(cradle: Record<string, unknown>, options: Options) {
    super(cradle, options)
    this.options_ = options || {}
  }

  static validateOptions(_options: Record<string, unknown>) { /* optional: provider reports "not configured" at runtime */ }

  private configured() {
    const o = this.options_
    if (!o.apiKey || !o.integrationId) throw new Error("NiftiPay is not configured (NIFTIPAY_API_KEY / NIFTIPAY_INTEGRATION_ID missing).")
    assertTestMode("NiftiPay", o.mode)
    return { ...o, baseUrl: (o.baseUrl || "https://www.niftipay.com").replace(/\/$/, "") }
  }

  private async status(orderKey: string) {
    const o = this.configured()
    const r = await fetch(`${o.baseUrl}/api/fiat/orders/${encodeURIComponent(orderKey)}`, { headers: { "x-api-key": o.apiKey!, Accept: "application/json" } })
    if (!r.ok) throw new Error(`NiftiPay status ${r.status}`)
    const j: any = await r.json()
    return String((j.order ?? j)?.status ?? "").toLowerCase()
  }

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const o = this.configured()
    const sessionId = sessionIdFrom(input as any)
    const reference = `${REF_PREFIX}${sessionId || Date.now()}`
    const data = (input.data || {}) as Record<string, any>
    const res = await fetch(`${o.baseUrl}/api/fiat/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "x-api-key": o.apiKey!, "Idempotency-Key": reference },
      body: JSON.stringify({
        integrationId: o.integrationId, amount: Math.round(Number(input.amount) * 100) / 100, currency: String(input.currency_code || "gbp").toUpperCase(),
        reference, email: data.email || undefined,
        // Docs "Buyer details": pass-through to the card processor (placeholders are generated when missing).
        firstName: data.first_name || undefined, lastName: data.last_name || undefined,
        phone: data.phone || undefined, country: data.country ? String(data.country).toUpperCase() : undefined, description: String(data.description || "Oxford Research Peptides staging order").slice(0, 500),
        serviceFeePayer: "merchant", returnUrl: data.return_url, failureUrl: data.cancel_url || data.return_url,
      }),
    })
    const text = await res.text()
    if (!res.ok) throw new Error(`NiftiPay ${res.status}: ${text.slice(0, 300)}`)
    const np = JSON.parse(text)
    // Docs: response is { order: { id, payUrl, status }, reference, qrUrl, display, pricing, expiresAt }
    const payUrl = np.order?.payUrl ?? np.payUrl ?? np.pay_url ?? np.url ?? np.checkoutUrl ?? np.order?.payUrl ?? np.data?.payUrl
    const orderKey = np.order?.id ?? np.id ?? np.orderKey ?? np.key ?? np.data?.id
    if (!payUrl) throw new Error("NiftiPay response missing payUrl")
    return { id: String(orderKey ?? reference), status: PaymentSessionStatus.REQUIRES_MORE, data: { reference, order_key: orderKey ? String(orderKey) : null, redirect_url: payUrl, session_id: sessionId, mode: o.mode } }
  }

  async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const data = (input.data || {}) as Record<string, any>
    if (data.paid_via_webhook) return { status: PaymentSessionStatus.CAPTURED, data }
    const s = data.order_key ? await this.status(String(data.order_key)) : ""
    if (PAID.has(s)) return { status: PaymentSessionStatus.CAPTURED, data: { ...data, psp_status: s } }
    if (FAILED.has(s)) return { status: PaymentSessionStatus.ERROR, data: { ...data, psp_status: s } }
    return { status: PaymentSessionStatus.REQUIRES_MORE, data: { ...data, psp_status: s } }
  }

  async getPaymentStatus(input: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const data = (input.data || {}) as Record<string, any>
    const s = data.order_key ? await this.status(String(data.order_key)).catch(() => "") : ""
    if (PAID.has(s)) return { status: PaymentSessionStatus.CAPTURED }
    if (FAILED.has(s)) return { status: PaymentSessionStatus.ERROR }
    return { status: PaymentSessionStatus.PENDING }
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> { return { data: input.data || {} } } // NiftiPay captures at payment time
  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> { return { data: input.data || {} } }
  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> { return { data: input.data || {} } }
  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    throw new Error("NiftiPay refunds are made in the NiftiPay dashboard; record the refund in Medusa afterwards.")
  }
  async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> { return input.data || {} }
  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> { return { data: { ...(input.data || {}), amount: input.amount } } }

  async getWebhookActionAndData(payload: ProviderWebhookPayload["payload"]): Promise<WebhookActionResult> {
    const secret = this.options_.webhookSecret
    if (!secret) return { action: PaymentActions.NOT_SUPPORTED }
    // Docs: x-timestamp (unix seconds) + x-signature "v1=<hex HMAC_SHA256(secret, `${ts}.${rawBody}`)>", reject > 5 min old.
    const raw = rawBody(payload as any)
    const ts = header(payload.headers as any, "x-timestamp")
    const sig = header(payload.headers as any, "x-signature")
    if (!ts || !sig) return { action: PaymentActions.NOT_SUPPORTED }
    const tsNum = Number(ts); const tsSec = tsNum > 1e12 ? tsNum / 1000 : tsNum
    if (!Number.isFinite(tsSec) || Math.abs(Date.now() / 1000 - tsSec) > 300) return { action: PaymentActions.NOT_SUPPORTED }
    if (!safeEqual("v1=" + hmacHex(secret, `${ts}.${raw}`), sig)) return { action: PaymentActions.NOT_SUPPORTED }
    const body: any = typeof payload.data === "object" && payload.data ? payload.data : JSON.parse(raw)
    const event = String(body.event ?? body.type ?? "").toLowerCase()
    const order = body.order ?? body.data?.order ?? body.data ?? body
    const reference = String(order?.merchantReference ?? order?.reference ?? body.merchantReference ?? body.reference ?? "")
    const status = String(order?.status ?? "").toLowerCase()
    if (!reference.startsWith(REF_PREFIX)) return { action: PaymentActions.NOT_SUPPORTED }
    const session_id = reference.slice(REF_PREFIX.length)
    const amount = Number(order?.amount ?? (order?.amountCents != null ? order.amountCents / 100 : 0))
    if (PAID.has(event) || PAID.has(status)) return { action: PaymentActions.SUCCESSFUL, data: { session_id, amount } }
    if (FAILED.has(event) || FAILED.has(status)) return { action: PaymentActions.FAILED, data: { session_id, amount } }
    return { action: PaymentActions.PENDING, data: { session_id, amount } }
  }
}

export default NiftiPayProviderService
