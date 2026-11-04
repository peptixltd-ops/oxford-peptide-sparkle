import { AbstractNotificationProviderService } from "@medusajs/framework/utils"
import type { NotificationTypes } from "@medusajs/framework/types"
import { appendFileSync, mkdirSync, readFileSync, existsSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { renderEmail } from "../../lib/email/templates"
import { EMAIL_BRAND } from "../../lib/email/brand"

type Options = { outboxPath?: string }

/**
 * Test-mode email provider (default until RESEND_API_KEY is set). Messages are
 * rendered with the real templates and written to a local outbox (JSONL index +
 * one .html per email). Nothing leaves the machine.
 */
class TestNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "test-email"
  protected outbox_: string

  constructor(_: Record<string, unknown>, options: Options = {}) {
    super()
    this.outbox_ = options.outboxPath || process.env.EMAIL_OUTBOX || `${process.cwd()}/data/email-outbox.jsonl`
  }

  async send(notification: NotificationTypes.ProviderSendNotificationDTO) {
    const key = `${notification.template}:${notification.to}:${JSON.stringify(notification.data || {})}`
    mkdirSync(dirname(this.outbox_), { recursive: true })
    const existing = existsSync(this.outbox_) ? readFileSync(this.outbox_, "utf8") : ""
    if (existing.includes(`"dedupe":${JSON.stringify(key)}`)) {
      return { id: `deduped:${key}` }
    }
    let subject: string | null = null
    let htmlFile: string | null = null
    try {
      const r = renderEmail(notification.template, (notification.data || {}) as Record<string, unknown>, notification.to)
      subject = r.subject
      const dir = join(dirname(this.outbox_), "email-outbox-html")
      mkdirSync(dir, { recursive: true })
      htmlFile = join(dir, `${Date.now()}-${notification.template.replace(/[^a-z0-9._-]/gi, "_")}.html`)
      writeFileSync(htmlFile, r.html)
    } catch (e) {
      subject = `(render failed: ${(e as Error).message})`
    }
    const row = {
      at: new Date().toISOString(),
      dedupe: key,
      from: `${EMAIL_BRAND.fromName} <${EMAIL_BRAND.fromEmail}>`,
      to: notification.to,
      subject,
      html_file: htmlFile,
      channel: notification.channel,
      template: notification.template,
      data: notification.data || {},
      mode: "test",
    }
    appendFileSync(this.outbox_, `${JSON.stringify(row)}\n`)
    return { id: key }
  }
}

export default TestNotificationProviderService
