import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs"
import { dirname } from "node:path"
import { randomBytes } from "node:crypto"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createCampaignsWorkflow, createPromotionsWorkflow } from "@medusajs/medusa/core-flows"
import { BFCM_CAMPAIGN, BFCM_PREFIX, normEmail } from "../lib/bfcm-codes"

/**
 * Creates unique 30% Black Friday codes for the consented audience.
 * Idempotent. Does not print emails or codes.
 *
 *   npx medusa exec ./src/scripts/create-bfcm-2026-codes.ts
 *
 * Mapping is written to BFCM_CODES_PATH (default /opt/orp/secrets/bfcm-2026-codes.json).
 */

const CODES_PATH = process.env.BFCM_CODES_PATH || "/opt/orp/secrets/bfcm-2026-codes.json"
const STARTS = new Date("2026-11-27T00:00:00+00:00")
const ENDS = new Date("2026-11-30T23:59:59+00:00")
const TEST_INFO = "info@oxfordresearchpeptides.com"
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
const TEST_DOMAINS = ["@example.com", "@mailinator.com", "@guerrillamail.com", "@blackhatstrategy.com", "@oxfordresearchpeptides.com"]

type Row = { email: string; code: string; promo_id: string }
type Mapping = {
  campaign: string
  campaign_id?: string
  starts_at: string
  ends_at: string
  created_at: string
  audience: Row[]
  test: Row[]
}

const isTestDomain = (email: string) => TEST_DOMAINS.some((d) => email.endsWith(d))

async function consentedEmails(pg: any): Promise<string[]> {
  const rows: Array<{ email: string }> = await pg.raw(`
    WITH emails AS (
      SELECT lower(btrim(email)) AS email FROM customer
       WHERE deleted_at IS NULL
         AND upper(coalesce(metadata->>'email_marketing_state','')) = 'SUBSCRIBED'
         AND email IS NOT NULL AND btrim(email) <> ''
      UNION
      SELECT lower(btrim(email)) FROM subscriber
       WHERE deleted_at IS NULL AND (source IS NULL OR source <> 'staging-test')
    ),
    supp AS (
      SELECT lower(btrim(email)) AS email FROM email_suppression WHERE deleted_at IS NULL
    )
    SELECT email FROM emails e
     WHERE e.email NOT IN (SELECT email FROM supp)
     ORDER BY email
  `).then((r: any) => r.rows || r)
  const seen = new Set<string>()
  const out: string[] = []
  for (const r of rows) {
    const e = normEmail(r.email)
    if (!e || seen.has(e) || isTestDomain(e)) continue
    seen.add(e)
    out.push(e)
  }
  return out
}

function mintCode(used: Set<string>) {
  for (let i = 0; i < 50; i++) {
    let suffix = ""
    const buf = randomBytes(5)
    for (let j = 0; j < 5; j++) suffix += ALPHABET[buf[j] % ALPHABET.length]
    const code = `${BFCM_PREFIX}${suffix}`
    if (!used.has(code)) {
      used.add(code)
      return code
    }
  }
  throw new Error("failed to mint a unique code")
}

async function ensureCampaign(container: any, pg: any) {
  const found = await pg("promotion_campaign").where({ campaign_identifier: BFCM_CAMPAIGN }).whereNull("deleted_at").select("id").first()
  if (found?.id) return found.id as string
  const { result } = await createCampaignsWorkflow(container).run({
    input: {
      campaignsData: [{
        name: "Black Friday 2026",
        campaign_identifier: BFCM_CAMPAIGN,
        starts_at: STARTS,
        ends_at: ENDS,
        budget: { type: "usage", limit: 10000 },
      }],
    } as any,
  })
  return result[0].id as string
}

async function createPromo(container: any, campaign_id: string, code: string, email: string) {
  const { result } = await createPromotionsWorkflow(container).run({
    input: {
      promotionsData: [{
        code,
        type: "standard",
        status: "active",
        is_automatic: false,
        limit: 1,
        campaign_id,
        metadata: { email, campaign: BFCM_CAMPAIGN },
        application_method: {
          type: "percentage",
          target_type: "order",
          allocation: "across",
          value: 30,
          currency_code: "gbp",
        },
      }],
    } as any,
  })
  return result[0].id as string
}

export default async function createBfcmCodes({ container }: ExecArgs) {
  const promo = container.resolve(Modules.PROMOTION) as any
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION) as any
  const emails = await consentedEmails(pg)
  console.log(`audience ${emails.length}`)

  let mapping: Mapping | null = null
  if (existsSync(CODES_PATH)) {
    mapping = JSON.parse(readFileSync(CODES_PATH, "utf8"))
    if (mapping && mapping.audience?.length === emails.length && mapping.campaign === BFCM_CAMPAIGN) {
      console.log(`already have ${mapping.audience.length} audience codes + ${mapping.test?.length || 0} test codes`)
      return
    }
  }

  const used = new Set<string>(
    ((await promo.listPromotions({}, { take: 10000, select: ["code"] })) as Array<{ code: string }>).map((p) => String(p.code).toUpperCase()),
  )

  let campaign_id = mapping?.campaign_id
  if (!campaign_id) campaign_id = await ensureCampaign(container, pg)

  const byEmail = new Map<string, Row>((mapping?.audience || []).map((r) => [r.email, r]))
  const testByEmail = new Map<string, Row>((mapping?.test || []).map((r) => [r.email, r]))

  let created = 0
  const audience: Row[] = []
  for (const email of emails) {
    if (byEmail.has(email)) {
      audience.push(byEmail.get(email)!)
      continue
    }
    const code = mintCode(used)
    const promo_id = await createPromo(container, campaign_id, code, email)
    audience.push({ email, code, promo_id })
    created++
    if (created % 50 === 0) console.log(`created ${created}`)
  }

  const test: Row[] = []
  if (testByEmail.has(TEST_INFO)) {
    test.push(testByEmail.get(TEST_INFO)!)
  } else {
    const code = mintCode(used)
    const promo_id = await createPromo(container, campaign_id, code, TEST_INFO)
    test.push({ email: TEST_INFO, code, promo_id })
    created++
  }

  const out: Mapping = {
    campaign: BFCM_CAMPAIGN,
    campaign_id,
    starts_at: STARTS.toISOString(),
    ends_at: ENDS.toISOString(),
    created_at: new Date().toISOString(),
    audience,
    test,
  }
  mkdirSync(dirname(CODES_PATH), { recursive: true })
  writeFileSync(CODES_PATH, JSON.stringify(out, null, 2), { mode: 0o600 })
  try {
    const { chmodSync, chownSync } = await import("node:fs")
    chmodSync(CODES_PATH, 0o600)
  } catch {}
  console.log(`done audience=${audience.length} test=${test.length} newly_created=${created} path_set=1`)
}
