import { AbstractNotificationProviderService, MedusaError } from "@medusajs/framework/utils"
import type { NotificationTypes } from "@medusajs/framework/types"
import { renderEmail } from "../../lib/email/templates"
import { EMAIL_BRAND } from "../../lib/email/brand"
import { unsubscribeUrl } from "../../lib/email/unsubscribe"

type Options = {
  apiKey?: string
  from?: string
  replyTo?: string
  /** Comma-separated emails or @domains. When set, anything else is refused (staging guard). */
  allowedRecipients?: string
}

/** Resend (https://resend.com) email provider. Selected only when RESEND_API_KEY is set. */
class ResendNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "resend"
  protected opts_: Required<Pick<Options, "from" | "replyTo">> & Options

  constructor(_: Record<string, unknown>, options: Options = {}) {
    super()
    this.opts_ = {
      ...options,
      from: options.from || `${EMAIL_BRAND.fromName} <${EMAIL_BRAND.fromEmail}>`,
      replyTo: options.replyTo || EMAIL_BRAND.supportEmail,
    }
  }

  static validateOptions(options: Record<string, unknown>) {
    if (!options.apiKey) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Resend provider needs apiKey (RESEND_API_KEY)")
  }

  private allowed(to: string) {
    const list = (this.opts_.allowedRecipients || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
    if (!list.length) return true
    const e = to.toLowerCase()
    return list.some((a) => (a.startsWith("@") ? e.endsWith(a) : e === a))
  }

  async send(n: NotificationTypes.ProviderSendNotificationDTO) {
    if (!this.allowed(n.to)) {
      return { id: `refused:not-in-EMAIL_ALLOWED_RECIPIENTS` }
    }
    const r = renderEmail(n.template, (n.data || {}) as Record<string, unknown>, n.to)
    const headers: Record<string, string> = {}
    if (r.marketing) {
      const u = unsubscribeUrl(n.to)
      headers["List-Unsubscribe"] = `<${u}>, <mailto:${EMAIL_BRAND.supportEmail}?subject=unsubscribe>`
      headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click"
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.opts_.apiKey}`,
        "Content-Type": "application/json",
        ...((n.data as any)?._key ? { "Idempotency-Key": String((n.data as any)._key).slice(0, 256) } : {}),
      },
      body: JSON.stringify({
        from: this.opts_.from,
        to: [n.to],
        reply_to: this.opts_.replyTo,
        subject: r.subject,
        html: r.html,
        text: r.text,
        headers,
        tags: [{ name: "template", value: n.template.replace(/[^a-zA-Z0-9_-]/g, "_") }],
      }),
    })
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string }
    if (!res.ok) {
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Resend ${res.status}: ${body.message || "send failed"}`)
    }
    return { id: body.id }
  }
}

export default ResendNotificationProviderService
