import { storefrontUrl } from "./brand"

/** Public, email-safe product stills. `/products/<slug>.png` is a Next.js PDP route, so these live under /brand. */
export const EMAIL_PRODUCT_IMG_DIR = "/brand/products"
export const EMAIL_IMG_WIDTH = 126
export const EMAIL_IMG_HEIGHT = 189

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/i
const FILE_IN_PRODUCTS = /(?:^|\/)products\/([a-z0-9-]+)\.(?:webp|png|jpe?g|gif|avif)(?:\?|#|$)/i
const LOCAL_PREVIEW = /^(?:assets\/|\.\/)/i

/** Relative preview paths used by render-email-previews (not live cart thumbnails). */
export function isLocalPreviewSrc(url?: string | null) {
  const u = String(url || "").trim()
  return Boolean(u) && !/^https?:\/\//i.test(u) && !u.startsWith("/") && !u.startsWith("//")
}

export function productSlugFromThumbnail(url?: string | null): string | null {
  if (!url) return null
  const m = String(url).match(FILE_IN_PRODUCTS)
  return m ? m[1].toLowerCase() : null
}

function cleanHandle(handle?: string | null): string | null {
  const h = String(handle || "").trim().replace(/^\/+|\/+$/g, "").toLowerCase()
  if (!h) return null
  const last = h.split("/").filter(Boolean).pop() || h
  return SLUG_RE.test(last) ? last : null
}

/**
 * Absolute public HTTPS PNG URL for an email <img>.
 * Rewrites relative paths, localhost/preview hosts, and WebP (unsupported in Gmail/Apple Mail)
 * to https://oxfordresearchpeptides.com/brand/products/<slug>.png. Falls back to the product handle
 * when the line-item / variant thumbnail is missing.
 */
export function emailThumbnailUrl(
  thumbnail?: string | null,
  productHandle?: string | null,
  site = storefrontUrl(),
): string | null {
  const base = String(site || "").replace(/\/$/, "")
  const slug = productSlugFromThumbnail(thumbnail) || cleanHandle(productHandle)
  if (slug) return `${base}${EMAIL_PRODUCT_IMG_DIR}/${slug}.png`

  const raw = String(thumbnail || "").trim()
  if (!raw || raw.startsWith("data:") || LOCAL_PREVIEW.test(raw) || isLocalPreviewSrc(raw)) return null

  // Already an absolute public PNG/JPG — keep it, unless it's a private/local/preview host or WebP.
  if (/^https:\/\//i.test(raw) && !/\.webp(?:\?|#|$)/i.test(raw) && !isPrivateOrPreviewHost(raw)) return raw

  if (raw.startsWith("/") && !raw.startsWith("//") && !/\.webp(?:\?|#|$)/i.test(raw)) {
    return `${base}${raw}`
  }
  return null
}

function isPrivateOrPreviewHost(url: string) {
  try {
    const { hostname } = new URL(url)
    return (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname.endsWith(".local") ||
      hostname.includes("preview") ||
      hostname.endsWith(".internal")
    )
  } catch {
    return true
  }
}

/** Src to put in the email: keep local preview files, otherwise the public PNG URL. */
export function emailImgSrc(thumbnail?: string | null, productHandle?: string | null) {
  if (isLocalPreviewSrc(thumbnail)) return thumbnail || null
  return emailThumbnailUrl(thumbnail, productHandle)
}
