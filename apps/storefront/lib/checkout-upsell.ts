import { BAC_WATER_UPSELL } from "./shopify";

/**
 * "People also usually buy this" cards in the navy order summary on /checkout.
 * Everything you may want to edit is in this file. Line ids are `product-slug::variant-id`
 * (same ids as lib/products.ts, which matches the Medusa catalogue and prices).
 */

/** Slot 1: bacteriostatic water 10ml (Medusa SKU BA10, £8.00) with the automatic £2 offer code. Set enabled/inStock to false to hide. */
export const CHECKOUT_ADDON = {
  enabled: true,
  inStock: true,
  slug: BAC_WATER_UPSELL.slug, // "bacteriostatic-water"
  variantId: "10mL", // Medusa SKU BA10
  code: BAC_WATER_UPSELL.code, // existing automatic £2 bac-water offer code
} as const;

export const UPSELL_ENABLED = true;
/** How many peptide suggestions to show after the bacteriostatic water card (slots 2 and 3). */
export const UPSELL_PEPTIDE_SLOTS = 2;

/**
 * Stock is NOT looked up live. This is a hand-kept snapshot of Mintsoft warehouse 7 (UNIT10A) taken 11 Dec 2026,
 * counting a line as in stock at 5 or more units. A line that is not listed here is treated as out of stock and never suggested.
 * Out of stock on that date (so left out): retatrutide 30/50/60mg, tirzepatide 40/50mg, bpc-157 5mg, bpc-tb500 10mg blend, ovagen, testagen, ahk-cu, ghrp-2.
 * Update this list by hand when stock changes (or ask for the automatic backend lookup).
 */
export const UPSELL_STOCK_AS_OF = "2026-12-11";
export const UPSELL_IN_STOCK: Record<string, boolean> = {
  "retatrutide::10mg": true, // RT10
  "retatrutide::20mg": true, // RT20
  "retatrutide::40mg": true, // RT40
  "tirzepatide::10mg": true, // TR10
  "tirzepatide::15mg": true, // TR15
  "tirzepatide::20mg": true, // TR20
  "tirzepatide::30mg": true, // TR30
  "tirzepatide::60mg": true, // TR60
  "bpc-157::10mg": true, // BC10
  "tb-500::10mg": true, // TB500
  "bpc-tb500::20mg-blend": true, // BB20
  "ghk-cu::100mg": true, // CU100
  "ghk-cu::50mg": true, // CU50
  "klow::80mg-blend": true, // KL80
  "glow::50mg": true, // BBG50
  "tesamorelin::10mg": true, // TSM10
  "ipamorelin::10mg": true, // IP10
};

/** Preferred suggestions by what is in the basket (first match wins, in order). Keys are product slugs. */
export const UPSELL_RELATED: Record<string, string[]> = {
  tirzepatide: ["retatrutide::10mg", "bpc-157::10mg", "tirzepatide::10mg", "tirzepatide::60mg"],
  retatrutide: ["tirzepatide::10mg", "bpc-157::10mg", "retatrutide::10mg", "retatrutide::20mg"],
  "bpc-157": ["tb-500::10mg", "retatrutide::10mg", "tirzepatide::10mg"],
  "tb-500": ["bpc-157::10mg", "retatrutide::10mg", "tirzepatide::10mg"],
  "bpc-tb500": ["bpc-157::10mg", "tb-500::10mg", "retatrutide::10mg"],
  "ghk-cu": ["ghk-cu::50mg", "bpc-157::10mg", "retatrutide::10mg"],
};

/** Fallback when nothing related applies. */
export const UPSELL_BESTSELLERS: string[] = [
  "retatrutide::10mg",
  "tirzepatide::10mg",
  "bpc-157::10mg",
  "tb-500::10mg",
  "ghk-cu::100mg",
  "bpc-tb500::20mg-blend",
  "klow::80mg-blend",
  "glow::50mg",
];
