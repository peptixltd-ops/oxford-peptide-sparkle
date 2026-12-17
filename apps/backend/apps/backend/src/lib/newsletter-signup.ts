import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createFixedCreditPromotion, mintUniqueCreditCode } from "./credit-promo"
import {
  addDays,
  existingWelcomeCode,
  isCreditCode,
  normalizeEmail,
  normalizePhone,
  parseConsent,
  planNewsletter,
  termsFor,
  validEmail,
  WELCOME_TERMS,
} from "./credit-codes"

type Container = { resolve: (key: string) => any }

export type SignupInput = {
  email?: unknown
  phone?: unknown
  source?: unknown
  email_consent?: unknown
  sms_consent?: unknown
}

export type SignupResult = {
  success: boolean
  code?: string | null
  expires_at?: string | null
  terms?: string | null
  offer?: "credit" | "legacy" | null
  customer_linked?: boolean
  error?: string
  status: number
}

function sourceOf(value: unknown): string {
  const source = String(value || "footer").slice(0, 40)
  return source === "checkout" || source === "popup" || source === "footer" ? source : "footer"
}

export async function subscribeNewsletter(container: Container, input: SignupInput): Promise<SignupResult> {
  const email = normalizeEmail(input.email)
  if (!validEmail(email)) return { success: false, error: "Please enter a valid email address.", status: 400 }
  const source = sourceOf(input.source)
  const phone = normalizePhone(input.phone)
  const emailConsent = parseConsent(input.email_consent)
  const newsletter = container.resolve("newsletter")
  const [existing] = await newsletter.listSubscribers({ email }, { take: 1 })
  const plan = planNewsletter({
    existing: existing || null,
    source,
    smsConsent: parseConsent(input.sms_consent),
    phone,
  })
  if (plan.error) return { success: false, error: plan.error, status: 400 }

  const now = new Date()
  let code = existingWelcomeCode(existing)
  let expires: Date | null = existing?.welcome_code_expires_at ? new Date(existing.welcome_code_expires_at) : null
  let minted = false

  if (plan.mint) {
    const welcomeCode = await mintUniqueCreditCode(container, async (candidate) => {
      const [row] = await newsletter.listSubscribers({ welcome_code: candidate }, { take: 1 })
      return !row
    })
    expires = addDays(now, 30)
    await createFixedCreditPromotion(container, {
      code: welcomeCode,
      email,
      kind: "welcome",
      startsAt: now,
      endsAt: expires,
    })
    code = welcomeCode
    minted = true
  }

  const record = {
    email,
    source: source === "checkout" && existing?.source ? existing.source : source,
    code: code || "",
    phone: phone || existing?.phone || null,
    email_consent: emailConsent,
    sms_consent: plan.smsConsent,
    consent_updated_at: now,
    welcome_code: isCreditCode(code) ? code : existing?.welcome_code || null,
    welcome_code_expires_at: isCreditCode(code) ? expires : existing?.welcome_code_expires_at || null,
  }

  const { email: _email, ...changes } = record
  if (!existing) {
    try {
      await newsletter.createSubscribers(record)
    } catch (error) {
      const [again] = await newsletter.listSubscribers({ email }, { take: 1 })
      if (!again) throw error
      await newsletter.updateSubscribers({ id: again.id, ...changes })
    }
  } else {
    await newsletter.updateSubscribers({ id: existing.id, ...changes })
  }

  if (emailConsent) {
    const flows = container.resolve("email_flows") as any
    const suppressed = await flows.listEmailSuppressions({ email }, { take: 20 })
    if (suppressed.length) await flows.deleteEmailSuppressions(suppressed.map((row: { id: string }) => row.id))
  }

  if (plan.sendWelcome && code) {
    await container.resolve(Modules.EVENT_BUS).emit({
      name: "newsletter.subscribed",
      data: { email, source, code, terms: WELCOME_TERMS, expires_at: expires ? expires.toISOString() : null },
    })
  }

  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: customers } = await query.graph({ entity: "customer", fields: ["id", "email"], filters: { email } })
  const offer = isCreditCode(code) ? "credit" : code ? "legacy" : null
  return {
    success: true,
    code,
    expires_at: expires ? expires.toISOString() : null,
    terms: offer === "credit" ? termsFor("welcome") : null,
    offer,
    customer_linked: Boolean(customers[0]),
    status: 200,
  }
}
