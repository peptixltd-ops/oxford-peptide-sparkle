"use client";

import { useState } from "react";
import {
  CHECKOUT_ADDON, UPSELL_BESTSELLERS, UPSELL_ENABLED, UPSELL_IN_STOCK, UPSELL_NEVER_SUGGEST,
  UPSELL_MAX_CARDS, UPSELL_STRENGTHS, UPSELL_TOGETHER,
} from "@/lib/checkout-upsell";
import { getProduct, type Product } from "@/lib/products";
import { isRetiredProductSlug } from "@/lib/retired-products";
import type { CheckoutLine } from "@/lib/shopify";

export const fmt = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

export const slugOf = (id: string) => id.split("::")[0];
export const variantOf = (id: string) => id.split("::")[1];

/** True when any bacteriostatic water line (any size) is in the checkout. */
export const hasBacWater = (lines: CheckoutLine[]) => lines.some((l) => slugOf(l.merchandiseId) === CHECKOUT_ADDON.slug);

const isStocked = (slug: string, variantId: string) => Boolean(UPSELL_IN_STOCK[`${slug}::${variantId}`]);

/** Strengths a customer may pick for a product: in-stock ones only (plus the one already chosen, if given). */
export function strengthOptions(product: Product, keep?: string) {
  return product.variants.filter((v) => v.id === keep || isStocked(product.slug, v.id));
}

/** Strength to offer first: the one bought most often in real orders, if in stock; otherwise the first in-stock one. */
export function defaultStrength(product: Product): string | null {
  const stocked = strengthOptions(product);
  if (!stocked.length) return null;
  if (product.slug === CHECKOUT_ADDON.slug && stocked.some((v) => v.id === CHECKOUT_ADDON.defaultVariantId)) return CHECKOUT_ADDON.defaultVariantId;
  for (const id of UPSELL_STRENGTHS[product.slug] || []) if (stocked.some((v) => v.id === id)) return id;
  return stocked[0].id;
}

/** Peptide suggestions (product slugs): what people bought in the same orders as the basket products, then bestsellers.
 *  Never a product already in the basket, only products with something in stock, one card per product. */
export function pickPeptideSuggestions(basket: CheckoutLine[], slots: number): string[] {
  const inBasket = new Set(basket.map((l) => slugOf(l.merchandiseId)));
  const score = new Map<string, number>();
  for (const slug of inBasket) for (const [other, n] of UPSELL_TOGETHER[slug] || []) score.set(other, (score.get(other) || 0) + n);
  const together = [...score.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s);
  const out: string[] = [];
  for (const slug of [...together, ...UPSELL_BESTSELLERS]) {
    if (out.length >= slots) break;
    const product = getProduct(slug);
    if (!product || isRetiredProductSlug(slug) || UPSELL_NEVER_SUGGEST.includes(slug)) continue;
    if (inBasket.has(slug) || out.includes(slug) || !defaultStrength(product)) continue;
    out.push(slug);
  }
  return out;
}

/** "People also usually buy this" for the navy order summary: bacteriostatic water first, then peptides people buy with the basket.
 *  `addedHere` are the products the customer added from these cards; they stay on screen as "Added ✓" with Remove. */
export function CheckoutUpsells({ lines, addedHere, onAdd, onSwap, onRemove }: {
  lines: CheckoutLine[]; addedHere: string[];
  onAdd: (slug: string, variantId: string) => void;
  onSwap: (slug: string, fromVariantId: string, toVariantId: string) => void;
  onRemove: (slug: string) => void;
}) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  if (!UPSELL_ENABLED || lines.length === 0) return null;
  const base = lines.filter((l) => !addedHere.includes(slugOf(l.merchandiseId))); // suggestions are chosen from what was there before
  const slugs: string[] = [];
  if (CHECKOUT_ADDON.enabled && !hasBacWater(base) && getProduct(CHECKOUT_ADDON.slug) && defaultStrength(getProduct(CHECKOUT_ADDON.slug)!)) slugs.push(CHECKOUT_ADDON.slug);
  const peptideLimit = UPSELL_MAX_CARDS - slugs.length; // 3 when the bac water card is shown, 4 when it is hidden
  const peptideSlugs = [...addedHere.filter((s) => s !== CHECKOUT_ADDON.slug && getProduct(s))];
  for (const s of pickPeptideSuggestions(base, UPSELL_MAX_CARDS)) if (peptideSlugs.length < peptideLimit && !peptideSlugs.includes(s)) peptideSlugs.push(s);
  slugs.push(...peptideSlugs.slice(0, peptideLimit));
  if (!slugs.length) return null;
  return (
    <section className="sc-xsell" aria-label="People also usually buy this">
      <h3 className="sc-xsell-title">People also usually buy this</h3>
      <p className="sc-xsell-note">For laboratory research use only.</p>
      <ul className="sc-xsell-list">
        {slugs.map((slug) => {
          const product = getProduct(slug)!;
          const line = lines.find((l) => slugOf(l.merchandiseId) === slug && addedHere.includes(slug));
          const added = Boolean(line);
          const current = added ? variantOf(line!.merchandiseId) : picked[slug] || defaultStrength(product) || product.variants[0].id;
          const options = strengthOptions(product, current);
          const variant = options.find((v) => v.id === current) || options[0];
          const label = (id: string) => (slug === CHECKOUT_ADDON.slug ? id.replace("mL", "ml") : id);
          return (
            <li key={slug} className={`sc-xsell-card ${added ? "sc-xsell-added" : ""}`}>
              <span className="sc-xsell-thumb"><img src={product.img} alt="" width={40} height={40} /></span>
              <span className="sc-xsell-text">
                <b>{product.name}</b>
                <span className="sc-xsell-sub">
                  {options.length > 1 ? (
                    <select className="sc-strength" aria-label={`Strength for ${product.name}`} value={variant.id}
                      onChange={(e) => (added ? onSwap(slug, current, e.target.value) : setPicked((p) => ({ ...p, [slug]: e.target.value })))}>
                      {options.map((v) => <option key={v.id} value={v.id}>{`${label(v.label)} · ${fmt(v.price)}`}</option>)}
                    </select>
                  ) : <><span className="sc-xsell-size">{label(variant.label)}</span><span className="sc-xsell-price">{fmt(variant.price)}</span></>}
                </span>
              </span>
              {added ? (
                <span className="sc-xsell-actions">
                  <span className="sc-xsell-done" aria-live="polite">Added ✓</span>
                  <button type="button" className="sc-xsell-remove" onClick={() => onRemove(slug)}>Remove</button>
                </span>
              ) : (
                <button type="button" className="sc-xsell-add" onClick={() => onAdd(slug, variant.id)} aria-label={`Add ${product.name} ${variant.label}`}>Add</button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
