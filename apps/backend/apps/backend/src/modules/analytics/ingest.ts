/**
 * Storefront event intake: bot filter, path filter, payload limits.
 * Kept free of the database so unit tests can run it directly.
 */

export const EVENT_TYPES = ["page_view", "add_to_cart", "reached_checkout"] as const
export type EventType = (typeof EVENT_TYPES)[number]

const BOT_UA =
  /(bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterestbot|redditbot|slackbot|twitterbot|telegrambot|discordbot|applebot|baiduspider|yandexbot|duckduckbot|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|amazonbot|headlesschrome|phantomjs|lighthouse|pagespeed|gtmetrix|wget|curl\/|python-requests|go-http-client|scrapy|whatsapp\/|previewbot)/i

const STATIC_PATH = /\.(?:js|mjs|css|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|txt|xml|json|webmanifest)$/i
const ID_RE = /^[A-Za-z0-9:_./-]{1,120}$/
const ACTOR_RE = /^[A-Za-z0-9_-]{8,80}$/

export type AcceptedEvent = {
  event_type: EventType
  visitor_id: string
  session_id: string
  path: string | null
  referrer: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  product_id: string | null
  variant_id: string | null
  quantity: number | null
  value_gbp: number | null
}

export type AssessedEvent =
  | { action: "ignore"; reason: "bot" | "path" }
  | { action: "reject"; error: string }
  | { action: "accept"; event: AcceptedEvent }

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  const ua = String(userAgent || "").trim()
  if (!ua) return false
  return BOT_UA.test(ua)
}

export function isIgnoredAnalyticsPath(path: string | null | undefined): boolean {
  if (!path) return false
  const clean = path.split("?")[0].split("#")[0]
  if (clean === "/api" || clean.startsWith("/api/")) return true
  if (clean === "/_next" || clean.startsWith("/_next/")) return true
  if (clean === "/hooks" || clean.startsWith("/hooks/")) return true
  return STATIC_PATH.test(clean)
}

function cleanText(value: unknown, max: number): string | null {
  if (value == null || value === "") return null
  const text = String(value).replace(/[\u0000-\u001F\u007F<>]/g, "").trim().slice(0, max)
  return text || null
}

function cleanPath(value: unknown): string | null {
  if (typeof value !== "string") return null
  const text = value.split("?")[0].split("#")[0].trim()
  if (!text.startsWith("/") || text.length > 300 || text.includes("..") || /\s/.test(text)) return null
  return text
}

function cleanId(value: unknown): string | null {
  if (value == null || value === "") return null
  const text = String(value).trim()
  return ID_RE.test(text) ? text : null
}

const hits = new Map<string, number[]>()

/** 120 accepted attempts per IP per rolling minute. In-memory only; never stored. */
export function allowAnalyticsIp(ip: string, now = Date.now()): boolean {
  const key = (ip || "unknown").slice(0, 64)
  const recent = (hits.get(key) || []).filter((at) => now - at < 60_000)
  if (recent.length >= 120) {
    hits.set(key, recent)
    return false
  }
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) hits.clear()
  return true
}

export function assessAnalyticsPayload(body: unknown, userAgent: string | null | undefined): AssessedEvent {
  if (isBotUserAgent(userAgent)) return { action: "ignore", reason: "bot" }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { action: "reject", error: "Event payload must be an object." }
  }
  const record = body as Record<string, unknown>
  if (Object.keys(record).length > 20) return { action: "reject", error: "Event payload has too many fields." }
  let encoded = ""
  try {
    encoded = JSON.stringify(record)
  } catch {
    return { action: "reject", error: "Event payload could not be read." }
  }
  if (encoded.length > 4000) return { action: "reject", error: "Event payload is too large." }

  const eventType = record.event_type
  if (eventType !== "page_view" && eventType !== "add_to_cart" && eventType !== "reached_checkout") {
    return { action: "reject", error: "Unknown event type." }
  }
  const visitorId = cleanText(record.visitor_id, 80)
  const sessionId = cleanText(record.session_id, 80)
  if (!visitorId || !ACTOR_RE.test(visitorId) || !sessionId || !ACTOR_RE.test(sessionId)) {
    return { action: "reject", error: "A valid visitor and session are required." }
  }

  const path = cleanPath(record.path)
  if (eventType === "page_view") {
    if (!path) return { action: "reject", error: "A page path is required." }
    if (isIgnoredAnalyticsPath(path)) return { action: "ignore", reason: "path" }
  }

  let quantity: number | null = null
  let value: number | null = null
  let productId: string | null = null
  let variantId: string | null = null
  if (eventType === "add_to_cart") {
    productId = cleanId(record.product_id)
    variantId = cleanId(record.variant_id)
    if (!productId && !variantId) return { action: "reject", error: "Add to cart needs a product or variant." }
    const qty = Number(record.quantity)
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) return { action: "reject", error: "Quantity must be a whole number from 1 to 99." }
    const amount = Number(record.value)
    if (!Number.isFinite(amount) || amount < 0 || amount > 100_000) return { action: "reject", error: "Value must be a GBP amount from 0 to 100000." }
    quantity = qty
    value = Math.round(amount * 100) / 100
  }

  return {
    action: "accept",
    event: {
      event_type: eventType,
      visitor_id: visitorId,
      session_id: sessionId,
      path: path && !isIgnoredAnalyticsPath(path) ? path : null,
      referrer: cleanText(record.referrer, 500),
      utm_source: cleanText(record.utm_source, 120),
      utm_medium: cleanText(record.utm_medium, 120),
      utm_campaign: cleanText(record.utm_campaign, 120),
      product_id: productId,
      variant_id: variantId,
      quantity,
      value_gbp: value,
    },
  }
}
