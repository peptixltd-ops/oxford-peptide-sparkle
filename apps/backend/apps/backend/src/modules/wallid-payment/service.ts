import { AbstractPaymentProvider, PaymentActions, PaymentSessionStatus } from "@medusajs/framework/utils"
import type {
  AuthorizePaymentInput, AuthorizePaymentOutput, CancelPaymentInput, CancelPaymentOutput, CapturePaymentInput, CapturePaymentOutput,
  DeletePaymentInput, DeletePaymentOutput, GetPaymentStatusInput, GetPaymentStatusOutput, InitiatePaymentInput, InitiatePaymentOutput,
  ProviderWebhookPayload, RefundPaymentInput, RefundPaymentOutput, RetrievePaymentInput, RetrievePaymentOutput, UpdatePaymentInput,
  UpdatePaymentOutput, WebhookActionResult,
} from "@medusajs/framework/types"
import { assertTestMode, hmacHex, header, rawBody, safeEqual, sessionIdFrom } from "../../lib/payment-safety"

/**
 * Wallid Pay by Bank (UK Open Banking) — hosted bank-selection page.
 * Based on Wallid's public API as used by their official WooCommerce plugin (wall-id-pay-by-bank):
 *   POST {apiBase}/api/payment/public/v1/pay/create {currency,total,orderId,shopId,checkoutUrl,successUrl,paymentType} -> paymentId
 *   redirect: {payBase}?data=base64({"paymentId":...})
 *   GET  {apiBase}/api/payment/public/v1/pay/{paymentId}/status
 *   Webhook: JSON {status: sent|paid|failed, order_id, paymentId, amount, reference}
 *            signed with X-Wallid-Signature (or X-Webhook-Signature) = hex HMAC_SHA256(terminalSecret, raw body)
 * Credentials come only from env (WALLID_*). Staging refuses live mode.
 */
type Options = { terminalId?: string; terminalSecret?: string; apiBaseUrl?: string; payBaseUrl?: string; paymentType?: string; mode?: string }

class WallidProviderService extends AbstractPaymentProvider<Options> {
  static identifier = "wallid"
  protected options_: Options

  constructor(cradle: Record<string, unknown>, options: Options) {
    super(cradle, options)
    this.options_ = options || {}
  }

  private configured() {
    const o = this.options_
    if (!o.terminalId || !o.terminalSecret) throw new Error("Wallid is not configured (WALLID_TERMINAL_ID / WALLID_TERMINAL_SECRET missing).")
    assertTestMode("Wallid", o.mode)
    const apiBase = (o.apiBaseUrl || "https://pay.wallid.co").replace(/\/$/, "")
    return { ...o, apiBase, payBase: (o.payBaseUrl || apiBase).replace(/\/$/, "") }
  }

  private async status(paymentId: string) {
    const o = this.configured()
    const r = await fetch(`${o.apiBase}/api/payment/public/v1/pay/${encodeURIComponent(paymentId)}/status`, {
      headers: { Accept: "application/json", "X-Terminal-ID": o.terminalId!, "X-Terminal-Secret": o.terminalSecret! },
    })
    if (!r.ok) throw new Error(`Wallid status ${r.status}`)
    const j: any = await r.json().catch(() => ({}))
    return String(j.status ?? j.data?.status ?? j).toLowerCase()
  }

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const o = this.configured()
    const sessionId = sessionIdFrom(input as any)
    const data = (input.data || {}) as Record<string, any>
    const res = await fetch(`${o.apiBase}/api/payment/public/v1/pay/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        currency: String(input.currency_code || "gbp").toUpperCase(), total: Number(input.amount), orderId: sessionId,
        shopId: o.terminalId, checkoutUrl: data.cancel_url || data.return_url, successUrl: data.return_url, paymentType: o.paymentType || "API",
      }),
    })
    const text = await res.text()
    if (!res.ok) throw new Error(`Wallid ${res.status}: ${text.slice(0, 300)}`)
    let parsed: any = text
    try { parsed = JSON.parse(text) } catch { /* plain string id */ }
    if (parsed?.errors) throw new Error(`Wallid: ${parsed.errors.map((e: any) => e.detail || e.title).join(", ")}`)
    const paymentId = typeof parsed === "string" ? parsed.replace(/"/g, "") : parsed?.paymentId
    if (!paymentId) throw new Error("Wallid response missing paymentId")
    const redirect = `${o.payBase}?data=${encodeURIComponent(Buffer.from(JSON.stringify({ paymentId })).toString("base64"))}`
    return { id: String(paymentId), status: PaymentSessionStatus.REQUIRES_MORE, data: { payment_id: String(paymentId), redirect_url: redirect, session_id: sessionId, mode: o.mode } }
  }

  async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const data = (input.data || {}) as Record<string, any>
    const s = data.payment_id ? await this.status(String(data.payment_id)) : ""
    if (s === "paid") return { status: PaymentSessionStatus.CAPTURED, data: { ...data, psp_status: s } }
    if (s === "failed") return { status: PaymentSessionStatus.ERROR, data: { ...data, psp_status: s } }
    // "sent" = customer authorised in their bank, funds not yet received
    return { status: s === "sent" ? PaymentSessionStatus.PENDING : PaymentSessionStatus.REQUIRES_MORE, data: { ...data, psp_status: s } }
  }

  async getPaymentStatus(input: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const data = (input.data || {}) as Record<string, any>
    const s = data.payment_id ? await this.status(String(data.payment_id)).catch(() => "") : ""
    if (s === "paid") return { status: PaymentSessionStatus.CAPTURED }
    if (s === "failed") return { status: PaymentSessionStatus.ERROR }
    return { status: PaymentSessionStatus.PENDING }
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> { return { data: input.data || {} } } // bank transfer settles on payment
  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> { return { data: input.data || {} } }
  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> { return { data: input.data || {} } }
  async refundPayment(_input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    throw new Error("Wallid refunds are made from the Wallid merchant portal; record the refund in Medusa afterwards.")
  }
  async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> { return input.data || {} }
  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> { return { data: { ...(input.data || {}), amount: input.amount } } }

  async getWebhookActionAndData(payload: ProviderWebhookPayload["payload"]): Promise<WebhookActionResult> {
    const secret = this.options_.terminalSecret
    if (!secret) return { action: PaymentActions.NOT_SUPPORTED }
    const raw = rawBody(payload as any)
    const sig = header(payload.headers as any, "x-wallid-signature") || header(payload.headers as any, "x-webhook-signature")
    if (!sig || !safeEqual(hmacHex(secret, raw), sig)) return { action: PaymentActions.NOT_SUPPORTED }
    const body: any = typeof payload.data === "object" && payload.data ? payload.data : JSON.parse(raw)
    const session_id = String(body.order_id ?? body.orderId ?? "")
    const amount = Number(body.amount ?? 0)
    if (!session_id) return { action: PaymentActions.NOT_SUPPORTED }
    if (body.status === "paid") return { action: PaymentActions.SUCCESSFUL, data: { session_id, amount } }
    if (body.status === "failed") return { action: PaymentActions.FAILED, data: { session_id, amount } }
    return { action: PaymentActions.PENDING, data: { session_id, amount } }
  }
}

export default WallidProviderService
