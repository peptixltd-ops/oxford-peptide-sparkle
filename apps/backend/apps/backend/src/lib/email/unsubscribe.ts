import { createHmac, timingSafeEqual } from "node:crypto"
import { backendPublicUrl } from "./brand"

const secret = () => process.env.UNSUBSCRIBE_SECRET || process.env.COOKIE_SECRET || "dev-unsubscribe-secret"

export function unsubscribeToken(email: string) {
  return createHmac("sha256", secret()).update(email.trim().toLowerCase()).digest("base64url").slice(0, 32)
}

export function verifyUnsubscribeToken(email: string, token: string) {
  const a = Buffer.from(unsubscribeToken(email))
  const b = Buffer.from(String(token || ""))
  return a.length === b.length && timingSafeEqual(a, b)
}

export function unsubscribeUrl(email: string) {
  const e = email.trim().toLowerCase()
  return `${backendPublicUrl()}/email/unsubscribe?e=${encodeURIComponent(e)}&t=${unsubscribeToken(e)}`
}
