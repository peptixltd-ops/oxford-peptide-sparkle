import { BAC_WATER_UPSELL } from "./shopify";

/**
 * "People also usually buy this" cards in the navy order summary on /checkout.
 * Line ids are `product-slug::variant-id` (same ids as lib/products.ts, which matches the Medusa catalogue and prices).
 *
 * The data block at the bottom is GENERATED from real ORP order history and a Mintsoft stock snapshot:
 *   node scripts/build-upsell-map.mjs --write
 * Everything above it is hand-edited settings.
 */

/** Slot 1: bacteriostatic water (3ml / 10ml; Medusa SKUs BA03 / BA10) with the automatic £2 offer code. Set enabled to false to hide. */
export const CHECKOUT_ADDON = {
  enabled: true,
  slug: BAC_WATER_UPSELL.slug, // "bacteriostatic-water"
  defaultVariantId: "10mL", // BA10
  code: BAC_WATER_UPSELL.code, // existing automatic £2 bac-water offer code
} as const;

export const UPSELL_ENABLED = true;
/** Most cards in the "People also usually buy this" section in total (bacteriostatic water counts as one card). */
export const UPSELL_MAX_CARDS = 3;
/** Products that are never offered as a peptide suggestion (they have their own slot or are not peptides). */
export const UPSELL_NEVER_SUGGEST: string[] = ["bacteriostatic-water", "acetic-acid-water"];

// BEGIN GENERATED (scripts/build-upsell-map.mjs) -- do not edit by hand; rerun the script
export const UPSELL_GENERATED_AT = "2026-12-11";
export const UPSELL_ORDER_SAMPLE = 318; // paid, non-test orders used
/** Orders each product appears in (product level). Used for the bestseller fallback. */
export const UPSELL_PRODUCT_ORDERS: Record<string, number> = {"retatrutide":146,"tirzepatide":55,"ghk-cu":39,"bpc-157":31,"bpc-tb500":24,"klow":17,"mots-c":17,"tb-500":16,"tesamorelin":7,"selank":6,"semax":6,"cagrilintide":4,"bacteriostatic-water":169,"ss-31":1,"nad":3,"eloralintide":4,"melanotan-2":4,"pt-141":4,"ipamorelin":2,"tesamorelin-ipamorelin":1,"dsip":1,"ahk-cu":2,"snap-8":1,"acetic-acid-water":1,"thymosin-alpha-1":1,"cartalax":1,"kisspeptin-10":1};
/** Per product: other products bought in the same order, most orders first: [product, shared orders]. */
export const UPSELL_TOGETHER: Record<string, Array<[string, number]>> = {"tb-500":[["bpc-157",9],["retatrutide",3],["ghk-cu",3]],"bacteriostatic-water":[["retatrutide",64],["tirzepatide",35],["ghk-cu",22],["bpc-157",19],["bpc-tb500",19],["klow",11],["mots-c",10],["tb-500",5]],"retatrutide":[["ghk-cu",10],["tirzepatide",7],["bpc-157",5],["mots-c",4],["bpc-tb500",3],["tb-500",3]],"tirzepatide":[["retatrutide",7]],"ghk-cu":[["retatrutide",10],["bpc-157",7],["bpc-tb500",7],["tb-500",3]],"bpc-tb500":[["ghk-cu",7],["retatrutide",3],["mots-c",3]],"mots-c":[["retatrutide",4],["selank",4],["bpc-157",3],["bpc-tb500",3]],"bpc-157":[["tb-500",9],["ghk-cu",7],["retatrutide",5],["mots-c",3],["pt-141",3]],"selank":[["mots-c",4]]};
/** Per product: strengths in order of how often they are bought (most common first). */
export const UPSELL_STRENGTHS: Record<string, string[]> = {"klow":["80mg-blend"],"tb-500":["10mg"],"retatrutide":["10mg","20mg","30mg","40mg","60mg","50mg"],"bacteriostatic-water":["10mL","3mL"],"tirzepatide":["60mg","20mg","40mg","10mg","30mg","15mg","50mg"],"ghk-cu":["50mg","100mg"],"ss-31":["50mg"],"bpc-tb500":["20mg-blend","10mg-blend"],"mots-c":["10mg","40mg"],"bpc-157":["10mg","5mg"],"cagrilintide":["10mg","5mg"],"nad":["500mg"],"tesamorelin":["10mg"],"eloralintide":["10mg"],"semax":["10mg","30mg"],"selank":["10mg"],"melanotan-2":["10mg"],"pt-141":["10mg"],"ipamorelin":["10mg"],"tesamorelin-ipamorelin":["17mg"],"dsip":["10mg"],"ahk-cu":["100mg"],"snap-8":["10mg"],"acetic-acid-water":["10mL"],"thymosin-alpha-1":["10mg"],"cartalax":["20mg"],"kisspeptin-10":["10mg"]};
/** Bestsellers by order count, used when a product has too few orders. */
export const UPSELL_BESTSELLERS: string[] = ["retatrutide","tirzepatide","ghk-cu","bpc-157","bpc-tb500","klow","mots-c","tb-500","tesamorelin","selank","semax","cagrilintide"];
/** Mintsoft warehouse stock snapshot: line ids (product::variant) with 5+ units on 2026-12-11. Not live. */
export const UPSELL_IN_STOCK: Record<string, boolean> = {"bacteriostatic-water::3mL":true,"bacteriostatic-water::10mL":true,"bpc-157::10mg":true,"cagrilintide::10mg":true,"cjc-1295-ipamorelin::10mg":true,"eloralintide::10mg":true,"ghk-cu::50mg":true,"ghk-cu::100mg":true,"glow::50mg":true,"ipamorelin::10mg":true,"klow::80mg-blend":true,"kpv::10mg":true,"melanotan-1::10mg":true,"melanotan-2::10mg":true,"mots-c::10mg":true,"nad::500mg":true,"nad::1000mg":true,"retatrutide::10mg":true,"retatrutide::20mg":true,"retatrutide::40mg":true,"selank::10mg":true,"semax::10mg":true,"ss-31::50mg":true,"tb-500::10mg":true,"bpc-tb500::20mg-blend":true,"tesamorelin-ipamorelin::17mg":true,"tesamorelin::10mg":true,"tirzepatide::10mg":true,"tirzepatide::15mg":true,"tirzepatide::20mg":true,"tirzepatide::30mg":true,"tirzepatide::60mg":true,"cjc-1295-no-dac::10mg":true,"5-amino-1mq::10mg":true,"dsip::10mg":true};
// END GENERATED
