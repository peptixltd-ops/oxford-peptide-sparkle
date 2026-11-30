import { existsSync, readFileSync } from "node:fs"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { hasMarketingConsent, sendOnce } from "../lib/email/send"

/**
 * Black Friday 2026 send job. Default is a dry run.
 *
 *   # counts only — no emails
 *   npx medusa exec ./src/scripts/send-bfcm-2026.ts
 *
 *   # one test of each of the 4 emails to info@ only
 *   BFCM_SEND_MODE=test-info npx medusa exec ./src/scripts/send-bfcm-2026.ts
 *
 *   # customer send — only if the user has given a final go
 *   BFCM_SEND_MODE=live BFCM_TEMPLATE=marketing.bfcm_launch BFCM_LIVE_CONFIRM=YES-SEND-TO-CUSTOMERS \
 *     BFCM_OPT_OUT_ONLY=1 BFCM_THROTTLE_MS=300 npx medusa exec ./src/scripts/send-bfcm-2026.ts
 *
 * Live mode also requires BFCM_LIVE_CONFIRM=YES-SEND-TO-CUSTOMERS. Do not set that
 * unless the user has approved this specific send.
 * BFCM_OPT_OUT_ONLY=1 still honours unsubscribes/suppressions but does not require
 * a prior marketing opt-in (approved buyer-union send only).
 */

const CODES_PATH = process.env.BFCM_CODES_PATH || "/opt/orp/secrets/bfcm-2026-codes.json"
const TEMPLATES = {
  teaser: "marketing.bfcm_teaser",
  launch: "marketing.bfcm_launch",
  reminder: "marketing.bfcm_reminder",
  final: "marketing.bfcm_final",
} as const

type Row = { email: string; code: string; promo_id: string }
type Mapping = { audience: Row[]; test: Row[] }

function loadMapping(): Mapping {
  if (!existsSync(CODES_PATH)) throw new Error("BFCM mapping file is missing")
  return JSON.parse(readFileSync(CODES_PATH, "utf8"))
}

async function personalisation(pg: any, email: string) {
  const customers = await pg("customer").whereRaw("lower(btrim(email)) = ?", [email]).whereNull("deleted_at").select("first_name", "id")
  const first = (customers as any[]).map((c) => String(c.first_name || "").trim()).find(Boolean) || undefined
  const ordered = await pg.raw(
    `SELECT count(*)::int AS n
       FROM "order" o
       LEFT JOIN order_payment_collection opc ON opc.order_id = o.id AND opc.deleted_at IS NULL
       LEFT JOIN payment p ON p.payment_collection_id = opc.payment_collection_id AND p.deleted_at IS NULL
       LEFT JOIN payment_collection pc ON pc.id = opc.payment_collection_id AND pc.deleted_at IS NULL
      WHERE o.deleted_at IS NULL
        AND lower(btrim(o.email)) = ?
        AND (
          o.status = 'completed'
          OR upper(coalesce(o.metadata->>'shopify_financial_status','')) IN ('PAID','PARTIALLY_PAID','PARTIALLY_REFUNDED','REFUNDED')
          OR p.captured_at IS NOT NULL
          OR coalesce(pc.captured_amount,0) > 0
        )`,
    [email],
  ).then((r: any) => (r.rows || r)[0])
  const n = Number(ordered?.n || 0)
  return { first_name: first, has_prior_order: n > 0 }
}

const TEST_DOMAIN = /@(example|mailinator|guerrillamail|blackhatstrategy|oxfordresearchpeptides)\.com$|@example\.invalid$/i

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function isConsented(pg: any, email: string) {
  const row = await pg.raw(
    `SELECT exists(
        SELECT 1 FROM customer
         WHERE deleted_at IS NULL AND lower(btrim(email)) = ? AND upper(coalesce(metadata->>'email_marketing_state','')) = 'SUBSCRIBED'
        UNION
        SELECT 1 FROM subscriber
         WHERE deleted_at IS NULL AND (source IS NULL OR source <> 'staging-test') AND lower(btrim(email)) = ?
      ) AS ok`,
    [email, email],
  ).then((r: any) => (r.rows || r)[0])
  return Boolean(row?.ok)
}

export default async function sendBfcm({ container }: ExecArgs) {
  const mode = String(process.env.BFCM_SEND_MODE || "dry-run")
  const templateArg = String(process.env.BFCM_TEMPLATE || "")
  const mapping = loadMapping()
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION) as any
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  if (mode === "live") {
    if (process.env.BFCM_LIVE_CONFIRM !== "YES-SEND-TO-CUSTOMERS") {
      throw new Error("Refusing live send: set BFCM_LIVE_CONFIRM=YES-SEND-TO-CUSTOMERS only after the user's final go")
    }
    if (!Object.values(TEMPLATES).includes(templateArg as any)) {
      throw new Error("Live send needs BFCM_TEMPLATE=marketing.bfcm_teaser|launch|reminder|final")
    }
  }

  if (mode === "test-info") {
    const row = (mapping.test || []).find((r) => r.email === "info@oxfordresearchpeptides.com")
    if (!row) throw new Error("No test code for info@ — run create-bfcm-2026-codes.ts first")
    const persona = { first_name: "James", has_prior_order: true } // preview personalisation so the test inbox shows the named variant
    const notification = container.resolve(Modules.NOTIFICATION) as any
    const results: Record<string, string> = {}
    for (const [key, template] of Object.entries(TEMPLATES)) {
      const sendKey = `bfcm-2026:test-info-v5:${key}`
      await notification.createNotifications({
        to: row.email,
        channel: "email",
        template,
        data: { code: row.code, first_name: persona.first_name, has_prior_order: persona.has_prior_order, _key: sendKey, _test: true },
        idempotency_key: sendKey,
      })
      results[key] = "sent"
    }
    console.log("test-info", JSON.stringify(results))
    return
  }

  const template = mode === "live" ? templateArg : templateArg || TEMPLATES.teaser
  if (mode === "dry-run") {
    console.log(`dry-run audience=${mapping.audience.length} test=${mapping.test.length} sample_template=${template}`)
    let consented = 0
    let skipped = 0
    for (const row of mapping.audience) {
      const gate = await hasMarketingConsent(container, row.email)
      if (gate.ok) consented++
      else skipped++
    }
    console.log(`consent_ok=${consented} consent_blocked=${skipped}`)
    return
  }

  if (mode !== "live") throw new Error(`Unknown BFCM_SEND_MODE=${mode}`)

  const optOutOnly = process.env.BFCM_OPT_OUT_ONLY === "1"
  const throttleMs = Math.max(0, Number(process.env.BFCM_THROTTLE_MS || 300))
  const step = template.replace("marketing.bfcm_", "")
  let sent = 0, skipped = 0, failed = 0, duplicate = 0
  let sentConsented = 0, sentBuyerNoConsent = 0
  let quotaStreak = 0
  const skipReasons: Record<string, number> = {}
  for (const row of mapping.audience) {
    const email = String(row.email || "").trim().toLowerCase()
    if (!email || TEST_DOMAIN.test(email)) {
      skipped++
      skipReasons.test_or_internal = (skipReasons.test_or_internal || 0) + 1
      continue
    }
    if (!optOutOnly) {
      const gate = await hasMarketingConsent(container, email)
      if (!gate.ok) {
        skipped++
        skipReasons[gate.reason || "no_consent"] = (skipReasons[gate.reason || "no_consent"] || 0) + 1
        continue
      }
    }
    const persona = await personalisation(pg, email)
    const consented = await isConsented(pg, email)
    const status = await sendOnce(container, {
      key: `bfcm-2026:${step}:${email}`,
      flow: "bfcm-2026",
      template,
      email,
      optOutOnly,
      data: { code: row.code, first_name: persona.first_name, has_prior_order: persona.has_prior_order },
    })
    if (status === "sent") {
      sent++
      if (consented) sentConsented++
      else sentBuyerNoConsent++
      quotaStreak = 0
    } else if (status === "skipped") {
      skipped++
      skipReasons.sendonce_skipped = (skipReasons.sendonce_skipped || 0) + 1
    } else if (status === "duplicate") duplicate++
    else {
      failed++
      const reasonRow = await pg("email_send").where({ key: `bfcm-2026:${step}:${email}` }).select("reason").first()
      const reason = String(reasonRow?.reason || "")
      if (/daily email sending quota|daily_quota_exceeded/i.test(reason)) {
        quotaStreak++
        if (quotaStreak >= 3) {
          skipReasons.aborted_daily_quota = (skipReasons.aborted_daily_quota || 0) + 1
          logger.warn("[bfcm] aborting live send: Resend daily quota exceeded")
          break
        }
      } else quotaStreak = 0
    }
    if (throttleMs) await sleep(throttleMs)
  }
  const summary = { template, sent, skipped, duplicate, failed, sent_consented: sentConsented, sent_buyer_without_consent: sentBuyerNoConsent, skip_reasons: skipReasons, throttle_ms: throttleMs, opt_out_only: optOutOnly }
  logger.info(`[bfcm] ${JSON.stringify(summary)}`)
  console.log(`live ${JSON.stringify(summary)}`)
}
