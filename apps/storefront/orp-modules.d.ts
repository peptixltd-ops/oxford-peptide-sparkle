declare module "@orp/config/discounts" {
  export function normaliseDiscountCode(raw: unknown): string | null;
  export const DISCOUNTS: Array<{ code: string; type: string; value: number; confirmed: boolean }>;
}

declare module "@orp/config/shipping" {
  export function quoteShipping(subtotal: number, country: string, method?: string, opts?: { publicPromo?: boolean }): {
    country: string;
    method: string;
    amount: number;
    label: string;
    currency: string;
  };
  export function shippingMethodsFor(country: string): string[];
}

declare module "@orp/config/bfcm-public-promo" {
  export const PUBLIC_BF_PROMO: {
    code: string; percent: number; endsAt: string; label: string;
    alreadyAppliedMessage: string; rejectMessage: string;
    shipping: { ukStandardAmount: number; ukStandardFreeFromGbp: number };
    header: string; cookie: string;
  };
  export function isPublicBfPromoWindow(now?: number): boolean;
  export function resolvePublicBfPromoMode(env?: NodeJS.ProcessEnv): "off" | "preview" | "on";
  export function publicBfPromoActive(opts?: { now?: number; mode?: string; preview?: boolean }): boolean;
  export function previewSecretValid(provided?: string | null, env?: NodeJS.ProcessEnv): boolean;
  export function publicBfPromoDiscount(subtotal: number): number;
  export function goodsAfterPublicBfPromo(subtotal: number): number;
  export function goodsForPromoShipping(cart: Record<string, unknown>): number;
  export function isPublicBfPromoCode(code?: string | null): boolean;
}

declare module "@orp/config/catalogue.json" {
  const catalogue: { products: Array<{ handle: string; title: string }> };
  export default catalogue;
}

declare module "@orp/config/research-index.json" {
  const research: Array<{ path: string; title: string; summary: string; page_type: string; populated: boolean }>;
  export default research;
}
