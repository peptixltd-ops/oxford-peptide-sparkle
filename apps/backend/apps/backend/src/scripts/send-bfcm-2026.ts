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
 *   BFCM_SEND_MODE=live BFCM_TEMPLATE=marketing.bfcm_teaser npx medusa exec ./src/scripts/send-bfcm-2026.ts
 *
 * Live mode also requires BFCM_LIVE_CONFIRM=YES-SEND-TO-CUSTOMERS. Do not set that
 * unless the user has approved this specific send.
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
  const ordered = await pg("order").whereRaw("lower(btrim(email)) = ?", [email]).where({ status: "completed" }).whereNull("deleted_at").count("id as n").first()
  const n = Number((ordered as any)?.n || (ordered as any)?.count || 0)
  return { first_name: first, has_prior_order: n > 0 }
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
      const sendKey = `bfcm-2026:test-info:${key}`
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

  const step = template.replace("marketing.bfcm_", "")
  let sent = 0, skipped = 0, failed = 0, duplicate = 0
  for (const row of mapping.audience) {
    const gate = await hasMarketingConsent(container, row.email)
    if (!gate.ok) {
      skipped++
      continue
    }
    const persona = await personalisation(pg, row.email)
    const status = await sendOnce(container, {
      key: `bfcm-2026:${step}:${row.email}`,
      flow: "bfcm-2026",
      template,
      email: row.email,
      data: { code: row.code, first_name: persona.first_name, has_prior_order: persona.has_prior_order },
    })
    if (status === "sent") sent++
    else if (status === "skipped") skipped++
    else if (status === "duplicate") duplicate++
    else failed++
  }
  logger.info(`[bfcm] ${template} sent=${sent} skipped=${skipped} duplicate=${duplicate} failed=${failed}`)
  console.log(`live ${template} sent=${sent} skipped=${skipped} duplicate=${duplicate} failed=${failed}`)
}
