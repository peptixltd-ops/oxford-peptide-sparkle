/**
 * First-party storefront analytics. Sends page views, add-to-cart and checkout
 * entry to our own API. Ad blockers do not see a third-party collector.
 * Bot and path rules match the Medusa ingest module.
 */

const VISITOR_KEY = "orp_vid"
const SESSION_KEY = "orp_fp_session"
const CHECKOUT_KEY = "orp_fp_checkout_for"
const SESSION_IDLE_MS = 30 * 60 * 1000

const BOT_UA =
  /(bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterestbot|redditbot|slackbot|twitterbot|telegrambot|discordbot|applebot|baiduspider|yandexbot|duckduckbot|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|amazonbot|headlesschrome|phantomjs|lighthouse|pagespeed|gtmetrix|wget|curl\/|python-requests|go-http-client|scrapy|whatsapp\/|previewbot)/i

const STATIC_PATH = /\.(?:js|mjs|css|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|txt|xml|json|webmanifest)$/i
const ACTOR_RE = /^[A-Za-z0-9_-]{8,80}$/
const OWN_HOST = /(^|\.)oxfordresearchpeptides\.com$|^localhost$|^127\.0\.0\.1$/i

type Session = {
  id: string
  last: number
  utm_source: string
  utm_medium: string
  utm_campaign: string
  referrer: string
}

type Touch = { utm_source: string; utm_medium: string; utm_campaign: string; referrer: string }

export function isBotUserAgent(userAgent: string | null | undefined) {
  const ua = String(userAgent || "").trim()
  return Boolean(ua) && BOT_UA.test(ua)
}

export function isIgnoredAnalyticsPath(path: string | null | undefined) {
  if (!path) return false
  const clean = path.split("?")[0].split("#")[0]
  if (clean === "/api" || clean.startsWith("/api/")) return true
  if (clean === "/_next" || clean.startsWith("/_next/")) return true
  if (clean === "/hooks" || clean.startsWith("/hooks/")) return true
  return STATIC_PATH.test(clean)
}

export function isCheckoutEntry(path: string) {
  if (path === "/checkout") return true
  if (!path.startsWith("/checkout/")) return false
  return !/^\/checkout\/(success|failed|return)(\/|$)/.test(path)
}

function newId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID()
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`
}

function canTrack() {
  return typeof window !== "undefined" && !isBotUserAgent(navigator.userAgent)
}

function readCookie(name: string) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : ""
}

function visitorId() {
  let id = ""
  try {
    id = readCookie(VISITOR_KEY) || localStorage.getItem(VISITOR_KEY) || ""
  } catch { /* storage unavailable */ }
  if (!ACTOR_RE.test(id)) id = newId()
  try { localStorage.setItem(VISITOR_KEY, id) } catch { /* ignore */ }
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : ""
    document.cookie = `${VISITOR_KEY}=${encodeURIComponent(id)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
  } catch { /* ignore */ }
  return id
}

function externalReferrer(referrer: string) {
  if (!referrer) return ""
  try {
    const host = new URL(referrer).hostname.replace(/^www\./i, "")
    if (!host || OWN_HOST.test(host)) return ""
    return referrer.slice(0, 500)
  } catch {
    return ""
  }
}

function readTouch(search?: string): Touch {
  const raw = search !== undefined ? search : window.location.search
  const params = new URLSearchParams(raw)
  return {
    utm_source: (params.get("utm_source") || "").slice(0, 120),
    utm_medium: (params.get("utm_medium") || "").slice(0, 120),
    utm_campaign: (params.get("utm_campaign") || "").slice(0, 120),
    referrer: externalReferrer(document.referrer || ""),
  }
}

function touchSession(search?: string): Session {
  const now = Date.now()
  const touch = readTouch(search)
  let current: Session | null = null
  try { current = JSON.parse(localStorage.getItem(SESSION_KEY) || "null") } catch { current = null }
  const expired = !current || !ACTOR_RE.test(current.id) || now - Number(current.last || 0) > SESSION_IDLE_MS
  const next: Session = expired
    ? { id: newId(), last: now, utm_source: touch.utm_source, utm_medium: touch.utm_medium, utm_campaign: touch.utm_campaign, referrer: touch.referrer }
    : {
        id: current!.id,
        last: now,
        utm_source: current!.utm_source || touch.utm_source,
        utm_medium: current!.utm_medium || touch.utm_medium,
        utm_campaign: current!.utm_campaign || touch.utm_campaign,
        referrer: current!.referrer || touch.referrer,
      }
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(next)) } catch { /* ignore */ }
  return next
}

function deliver(payload: Record<string, unknown>) {
  try {
    const body = JSON.stringify(payload)
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" })
      if (navigator.sendBeacon("/api/analytics/event", blob)) return
    }
  } catch { /* fall through to fetch */ }
  try {
    void fetch("/api/analytics/event", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => undefined)
  } catch { /* analytics must never surface an error */ }
}

function basePayload(session: Session, path?: string) {
  return {
    visitor_id: visitorId(),
    session_id: session.id,
    path: path ? path.slice(0, 300) : undefined,
    referrer: session.referrer || undefined,
    utm_source: session.utm_source || undefined,
    utm_medium: session.utm_medium || undefined,
    utm_campaign: session.utm_campaign || undefined,
  }
}

export function trackStorePageView(path: string, search = "") {
  try {
    if (!canTrack()) return
    const clean = (path || "/").split("?")[0] || "/"
    if (isIgnoredAnalyticsPath(clean)) return
    const session = touchSession(search)
    deliver({ event_type: "page_view", ...basePayload(session, clean) })
  } catch { /* ignore */ }
}

export function trackStoreAddToCart(input: { product_id?: string | null; variant_id?: string | null; quantity: number; value: number }) {
  try {
    if (!canTrack()) return
    const quantity = Math.round(Number(input.quantity))
    if (!Number.isInteger(quantity) || quantity < 1) return
    const session = touchSession()
    deliver({
      event_type: "add_to_cart",
      ...basePayload(session, window.location.pathname),
      product_id: input.product_id || undefined,
      variant_id: input.variant_id || undefined,
      quantity,
      value: Math.round((Number(input.value) || 0) * 100) / 100,
    })
  } catch { /* ignore */ }
}

export function trackStoreCheckout(path: string) {
  try {
    if (!canTrack()) return
    const session = touchSession()
    try {
      if (sessionStorage.getItem(CHECKOUT_KEY) === session.id) return
      sessionStorage.setItem(CHECKOUT_KEY, session.id)
    } catch { /* if storage is blocked, still send this one */ }
    deliver({ event_type: "reached_checkout", ...basePayload(session, path) })
  } catch { /* ignore */ }
}

export function storedBasketHasItems() {
  if (typeof window === "undefined") return false
  try {
    const cart = JSON.parse(localStorage.getItem("orp_cart_v2") || "[]") as Array<{ qty?: number }>
    if (Array.isArray(cart) && cart.some((item) => item && Number(item.qty) > 0)) return true
  } catch { /* ignore */ }
  try {
    const handoff = JSON.parse(sessionStorage.getItem("orp_checkout_lines") || "null") as { lines?: Array<{ quantity?: number }> } | null
    if (handoff && Array.isArray(handoff.lines) && handoff.lines.some((line) => line && Number(line.quantity) > 0)) return true
  } catch { /* ignore */ }
  return false
}
