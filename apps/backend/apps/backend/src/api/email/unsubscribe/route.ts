import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { EMAIL_FLOWS_MODULE } from "../../../modules/email-flows"
import { verifyUnsubscribeToken } from "../../../lib/email/unsubscribe"
import { EMAIL_BRAND, storefrontUrl } from "../../../lib/email/brand"

async function unsubscribe(req: MedusaRequest) {
  const q = { ...(req.query as Record<string, string>), ...((req.body as Record<string, string>) || {}) }
  const email = String(q.e || "").trim().toLowerCase()
  if (!email || !verifyUnsubscribeToken(email, String(q.t || ""))) return false
  const flows = req.scope.resolve(EMAIL_FLOWS_MODULE) as any
  const existing = await flows.listEmailSuppressions({ email })
  if (!existing.length) await flows.createEmailSuppressions({ email, reason: "unsubscribe", source: "email_link" })
  // Mirror onto the customer record so admin shows the opt-out.
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({ entity: "customer", fields: ["id", "metadata"], filters: { email } })
  const customers = req.scope.resolve(Modules.CUSTOMER) as any
  for (const c of data as any[]) {
    await customers.updateCustomers(c.id, { metadata: { ...(c.metadata || {}), email_marketing_state: "UNSUBSCRIBED", email_marketing_updated_at: new Date().toISOString() } })
  }
  return true
}

const page = (ok: boolean) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribe</title></head>
<body style="margin:0;background:#f6f4f0;font-family:Helvetica,Arial,sans-serif;color:#101d2e"><div style="max-width:480px;margin:60px auto;background:#fff;border:1px solid #efe8db;padding:32px">
<h1 style="font-family:Georgia,serif;font-weight:400">${ok ? "You're unsubscribed" : "Link not valid"}</h1>
<p>${ok ? "You won't receive marketing emails from Oxford Research Peptides any more. Order and account emails will still be sent." : `This unsubscribe link is invalid. Email <a href="mailto:${EMAIL_BRAND.supportEmail}">${EMAIL_BRAND.supportEmail}</a> and we'll remove you.`}</p>
<p><a href="${storefrontUrl()}" style="color:#13214c">Back to the shop</a></p></div></body></html>`

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const ok = await unsubscribe(req)
  res.status(ok ? 200 : 400).setHeader("content-type", "text/html; charset=utf-8").send(page(ok))
}

/** RFC 8058 one-click (List-Unsubscribe-Post). */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const ok = await unsubscribe(req)
  res.status(ok ? 200 : 400).json({ ok })
}
