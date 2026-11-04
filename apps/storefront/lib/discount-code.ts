"use client";
// Browser-safe storage for a discount code captured from email links or typed in the cart.
import { useSyncExternalStore } from "react";

export const DISCOUNT_KEY = "orp_discount";
export const DISCOUNT_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const CODE_RE = /^[A-Z0-9_-]{1,40}$/;

export function normalizeDiscountCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  return CODE_RE.test(code) ? code : null;
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function getSavedDiscount(now = Date.now()): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DISCOUNT_KEY);
    if (!raw) return null;
    const { code, expires } = JSON.parse(raw) as { code?: string; expires?: number };
    if (!code || typeof expires !== "number" || expires <= now) {
      window.localStorage.removeItem(DISCOUNT_KEY);
      return null;
    }
    return normalizeDiscountCode(code);
  } catch {
    return null;
  }
}

export function saveDiscount(raw: unknown): string | null {
  const code = normalizeDiscountCode(raw);
  if (!code || typeof window === "undefined") return null;
  try {
    window.localStorage.setItem(DISCOUNT_KEY, JSON.stringify({ code, expires: Date.now() + DISCOUNT_TTL_MS }));
  } catch {}
  emit();
  return code;
}

export function clearDiscount() {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(DISCOUNT_KEY); } catch {}
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === DISCOUNT_KEY) l(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}

export function useSavedDiscount(): string | null {
  return useSyncExternalStore(subscribe, () => getSavedDiscount(), () => null);
}

/** Reads ?discount= / ?discount_code= from a URL search string. */
export function discountFromSearch(search: string): string | null {
  const p = new URLSearchParams(search);
  return normalizeDiscountCode(p.get("discount") ?? p.get("discount_code"));
}

export type DiscountLine = { merchandiseId: string; quantity: number };

/** Lines from the local basket (orp_cart_v2), in the slug::variant form the server expects. */
export function basketLines(): DiscountLine[] {
  try {
    const items = JSON.parse(localStorage.getItem("orp_cart_v2") || "[]") as Array<{ slug: string; variantId: string; qty: number }>;
    return items.map((i) => ({ merchandiseId: `${i.slug}::${i.variantId}`, quantity: i.qty }));
  } catch { return []; }
}

/** Asks the server (Medusa) whether the code applies to these lines. */
export async function checkDiscount(raw: unknown, lines: DiscountLine[] = basketLines()): Promise<{ code: string; discount: number }> {
  const code = normalizeDiscountCode(raw);
  if (!code) throw new Error("Enter a valid discount code.");
  const r = await fetch("/api/discount", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, lines }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Could not check that code.");
  return d;
}

/** Last server quote for the saved code, keyed by basket so totals never use a stale amount. */
const quotes = new Map<string, number>();
const keyOf = (code: string, lines: DiscountLine[]) => code + "|" + lines.map((l) => `${l.merchandiseId}x${l.quantity}`).sort().join(",");
export function rememberQuote(code: string, lines: DiscountLine[], amount: number) { quotes.set(keyOf(code, lines), amount); emit(); }
export function quotedDiscount(code: string | null, lines: DiscountLine[]): number | null {
  return code ? quotes.get(keyOf(code, lines)) ?? null : null;
}
