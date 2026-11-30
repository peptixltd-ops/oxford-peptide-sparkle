// TikTok Pixel event layer (client side). Base snippet loads pixel DB3R1ARC77UA626EL34G in app/layout.tsx.
// Events go through the named instance so they cannot land on another pixel.
// Only the production hostname reports to the live pixel.

import { hasAnalyticsConsent } from "@/lib/consent";

export const TIKTOK_PIXEL_ID = "DB3R1ARC77UA626EL34G";
export const COOKIE_CONSENT_KEY = "orp_cookie_consent_v1";


export type TikTokContent = {
  content_id: string;
  content_type: "product";
  content_name: string;
  content_category?: string;
  brand?: string;
  quantity: number;
  price: number;
};

type TtqInstance = {
  track: (event: string, params?: Record<string, unknown>, opts?: { event_id?: string }) => void;
  page: (params?: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    ttq?: { instance?: (id: string) => TtqInstance } & Partial<TtqInstance>;
  }
}

export function tiktokEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return /(^|\.)oxfordresearchpeptides\.com$/.test(window.location.hostname);
}

function instance(): TtqInstance | null {
  if (!tiktokEnabled()) return null;
  const ttq = window.ttq;
  if (!ttq) return null;
  if (typeof ttq.instance === "function") return ttq.instance(TIKTOK_PIXEL_ID);
  return typeof ttq.track === "function" ? (ttq as TtqInstance) : null;
}

/** Apply a cookie-banner choice to the pixel (held until a choice is made). */
export function tiktokSetConsent(value: "accepted" | "rejected") {
  const ttq = typeof window !== "undefined" ? (window.ttq as Record<string, unknown> | undefined) : undefined;
  const fn = ttq?.[value === "accepted" ? "grantConsent" : "revokeConsent"];
  try {
    if (typeof fn === "function") (fn as () => void).call(ttq);
  } catch {
    /* ignore */
  }
}

export function tiktokPage() {
  if (!hasAnalyticsConsent()) return;
  try {
    instance()?.page();
  } catch {
    /* ignore */
  }
}

export function tiktokTrack(
  event: "ViewContent" | "AddToCart" | "InitiateCheckout",
  args: { contents: TikTokContent[]; value: number; currency: string; eventId: string },
) {
  if (!hasAnalyticsConsent()) return;
  const ttq = instance();
  if (!ttq) return;
  const first = args.contents[0];
  try {
    ttq.track(
      event,
      {
        contents: args.contents,
        ...(args.contents.length === 1 && first
          ? {
              content_id: first.content_id,
              content_type: first.content_type,
              content_name: first.content_name,
              quantity: first.quantity,
              price: first.price,
            }
          : { content_type: "product" }),
        value: Number(args.value.toFixed(2)),
        currency: args.currency,
      },
      { event_id: args.eventId },
    );
  } catch {
    /* never let tracking break the shopping flow */
  }
}

/** TikTok click id + first-party cookie, kept for attribution. */
export function tiktokAttribution(): { ttclid: string | null; ttp: string | null } {
  if (typeof window === "undefined") return { ttclid: null, ttp: null };
  const url = new URLSearchParams(window.location.search);
  let stored: string | null = null;
  try { stored = window.localStorage.getItem("orp_ttclid"); } catch { /* ignore */ }
  const fromUrl = url.get("ttclid");
  if (fromUrl) { try { window.localStorage.setItem("orp_ttclid", fromUrl); } catch { /* ignore */ } }
  const ttp = document.cookie.match(/(?:^|;\s*)_ttp=([^;]+)/)?.[1];
  return { ttclid: fromUrl ?? stored, ttp: ttp ? decodeURIComponent(ttp) : null };
}
