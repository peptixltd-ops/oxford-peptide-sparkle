import { createHmac, timingSafeEqual } from "crypto"

/**
 * Real payment providers stay in test mode on staging. A provider is only usable when
 * its credentials are present AND its mode is "sandbox"/"test", unless ALLOW_LIVE_PAYMENTS
 * is explicitly "true" (never set on staging).
 */
export function assertTestMode(provider: string, mode?: string) {
  const m = String(mode || "").toLowerCase()
  if (m === "sandbox" || m === "test") return
  if (process.env.ALLOW_LIVE_PAYMENTS === "true" && m === "live") return
  throw new Error(`${provider} is not in sandbox/test mode. Live payments are disabled on staging.`)
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export function hmacHex(secret: string, body: string) {
  return createHmac("sha256", secret).update(body).digest("hex")
}

export function rawBody(payload: { rawData?: unknown; data?: unknown }) {
  const raw = payload.rawData as unknown
  if (typeof raw === "string") return raw
  if (raw && typeof (raw as Buffer).toString === "function" && Buffer.isBuffer(raw)) return (raw as Buffer).toString("utf8")
  return JSON.stringify(payload.data ?? {})
}

export function header(headers: Record<string, unknown> | undefined, name: string) {
  if (!headers) return null
  const v = headers[name] ?? headers[name.toLowerCase()]
  return Array.isArray(v) ? String(v[0]) : v == null ? null : String(v)
}

/** Medusa passes the payment session id to providers; we use it as the PSP reference. */
export function sessionIdFrom(input: { data?: Record<string, unknown>; context?: Record<string, unknown> }) {
  return String(input.data?.session_id ?? input.context?.idempotency_key ?? "")
}
