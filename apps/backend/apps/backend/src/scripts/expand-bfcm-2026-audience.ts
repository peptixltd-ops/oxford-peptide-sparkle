/**
 * Adds unique 30% BLACKFRIDAY- codes for new launch recipients who do not
 * already have one. Idempotent. Does not print emails or codes.
 *
 *   npx medusa exec ./src/scripts/expand-bfcm-2026-audience.ts
 */
import { writeFileSync, existsSync, readFileSync, chmodSync } from "node:fs"
import { randomBytes } from "node:crypto"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createPromotionsWorkflow } from "@medusajs/medusa/core-flows"
import { BFCM_CAMPAIGN, BFCM_PREFIX, normEmail } from "../lib/bfcm-codes"

const CODES_PATH = process.env.BFCM_CODES_PATH || "/opt/orp/secrets/bfcm-2026-codes.json"
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

type Row = { email: string; code: string; promo_id: string }
type Mapping = {
  campaign: string
  campaign_id?: string
  starts_at: string
  ends_at: string
  created_at: string
  expanded_at?: string
  audience: Row[]
  test: Row[]
}

const TEST_DOMAIN = /@(example|mailinator|guerrillamail|blackhatstrategy|oxfordresearchpeptides)\.com$|@example\.invalid$/i
export const REAL_ORDER_EMAILS_SQL = `
  SELECT DISTINCT lower(btrim(o.email)) AS email
    FROM "order" o
    LEFT JOIN order_payment_collection opc ON opc.order_id = o.id AND opc.deleted_at IS NULL
    LEFT JOIN payment p ON p.payment_collection_id = opc.payment_collection_id AND p.deleted_at IS NULL
    LEFT JOIN payment_collection pc ON pc.id = opc.payment_collection_id AND pc.deleted_at IS NULL
   WHERE o.deleted_at IS NULL
     AND o.email IS NOT NULL AND btrim(o.email) <> ''
     AND (
       o.status = 'completed'
       OR upper(coalesce(o.metadata->>'shopify_financial_status','')) IN ('PAID','PARTIALLY_PAID','PARTIALLY_REFUNDED','REFUNDED')
       OR p.captured_at IS NOT NULL
       OR coalesce(pc.captured_amount,0) > 0
     )
`

const AUDIENCE_SQL = `
WITH real_orders AS (${REAL_ORDER_EMAILS_SQL}),
test_names AS (
  SELECT lower(btrim(x.email)) AS email FROM (
    SELECT o.email FROM "order" o
      LEFT JOIN order_address a ON a.id = o.shipping_address_id
     WHERE o.deleted_at IS NULL AND o.email IS NOT NULL
       AND lower(btrim(coalesce(a.first_name,'')) || ' ' || btrim(coalesce(a.last_name,'')))
           ~ '^(abed hardcastle|flow test|staging test|test test|test buyer)$'
    UNION
    SELECT c.email FROM customer c
     WHERE c.deleted_at IS NULL AND c.email IS NOT NULL
       AND lower(btrim(coalesce(c.first_name,'')) || ' ' || btrim(coalesce(c.last_name,'')))
           ~ '^(abed hardcastle|flow test|staging test|test test|test buyer)$'
  ) x
),
supp AS (
  SELECT lower(btrim(email)) AS email FROM email_suppression WHERE deleted_at IS NULL
),
unsub_meta AS (
  SELECT lower(btrim(email)) AS email FROM customer
   WHERE deleted_at IS NULL AND upper(coalesce(metadata->>'email_marketing_state','')) = 'UNSUBSCRIBED'
),
consented AS (
  SELECT lower(btrim(email)) AS email FROM customer
   WHERE deleted_at IS NULL AND email IS NOT NULL AND btrim(email) <> ''
     AND upper(coalesce(metadata->>'email_marketing_state','')) = 'SUBSCRIBED'
  UNION
  SELECT lower(btrim(email)) FROM subscriber
   WHERE deleted_at IS NULL AND (source IS NULL OR source <> 'staging-test') AND email IS NOT NULL
),
blocked AS (
  SELECT email FROM supp
  UNION SELECT email FROM unsub_meta
  UNION SELECT email FROM test_names
),
buyers AS (SELECT DISTINCT email FROM real_orders),
list AS (SELECT DISTINCT email FROM consented),
audience AS (
  SELECT email FROM buyers
  UNION
  SELECT email FROM list
)
SELECT a.email,
       (a.email IN (SELECT email FROM list)) AS consented,
       (a.email IN (SELECT email FROM buyers)) AS buyer
  FROM audience a
 WHERE a.email NOT IN (SELECT email FROM blocked)
   AND a.email !~* '@(example|mailinator|guerrillamail|blackhatstrategy|oxfordresearchpeptides)\\.com$'
   AND a.email !~* '@example\\.invalid$'
 ORDER BY a.email
`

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

export default async function expandBfcmAudience({ container }: ExecArgs) {
  const promo = container.resolve(Modules.PROMOTION) as any
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION) as any
  if (!existsSync(CODES_PATH)) throw new Error("BFCM mapping file is missing")
  const mapping = JSON.parse(readFileSync(CODES_PATH, "utf8")) as Mapping
  if (!mapping.campaign_id) throw new Error("mapping is missing campaign_id")

  const rows: Array<{ email: string; consented: boolean; buyer: boolean }> = await pg.raw(AUDIENCE_SQL).then((r: any) => r.rows || r)
  const wanted = rows.map((r) => normEmail(r.email)).filter((e) => e && !TEST_DOMAIN.test(e))
  const wantedSet = new Set(wanted)

  const existing = new Map<string, Row>((mapping.audience || []).map((r) => [normEmail(r.email), r]))
  const already = [...wantedSet].filter((e) => existing.has(e)).length
  const needed = [...wantedSet].filter((e) => !existing.has(e))
  const dropped = [...existing.keys()].filter((e) => !wantedSet.has(e)).length

  console.log(`wanted=${wantedSet.size} already_coded=${already} need_codes=${needed.length} previous_not_in_list=${dropped} consented=${rows.filter((r) => r.consented).length} buyers=${rows.filter((r) => r.buyer).length}`)

  const used = new Set<string>(
    ((await promo.listPromotions({}, { take: 20000, select: ["code"] })) as Array<{ code: string }>).map((p) => String(p.code).toUpperCase()),
  )

  let created = 0
  const audience: Row[] = []
  for (const email of [...wantedSet].sort()) {
    if (existing.has(email)) {
      audience.push(existing.get(email)!)
      continue
    }
    const code = mintCode(used)
    const promo_id = await createPromo(container, mapping.campaign_id, code, email)
    audience.push({ email, code, promo_id })
    created++
    if (created % 20 === 0) console.log(`created ${created}`)
  }

  const out: Mapping = {
    ...mapping,
    expanded_at: new Date().toISOString(),
    audience,
    test: mapping.test || [],
  }
  writeFileSync(CODES_PATH, JSON.stringify(out, null, 2), { mode: 0o600 })
  chmodSync(CODES_PATH, 0o600)
  console.log(`done audience=${audience.length} newly_created=${created}`)
}
