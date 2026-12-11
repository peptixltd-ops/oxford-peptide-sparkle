"use client";

import { CHECKOUT_ADDON, UPSELL_BESTSELLERS, UPSELL_ENABLED, UPSELL_IN_STOCK, UPSELL_PEPTIDE_SLOTS, UPSELL_RELATED } from "@/lib/checkout-upsell";
import { getProduct, getVariant } from "@/lib/products";
import { isRetiredProductSlug } from "@/lib/retired-products";
import type { CheckoutLine } from "@/lib/shopify";

const fmt = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

export const addonLineId = `${CHECKOUT_ADDON.slug}::${CHECKOUT_ADDON.variantId}`;

const slugOf = (id: string) => id.split("::")[0];

/** True when any bacteriostatic water line (any size) is already in the checkout. */
export const hasBacWater = (lines: CheckoutLine[]) => lines.some((l) => slugOf(l.merchandiseId) === CHECKOUT_ADDON.slug);

/** Peptide suggestions: related to the basket first, then bestsellers. Never already in the basket, only in stock, one per product. */
export function pickPeptideSuggestions(basket: CheckoutLine[], slots = UPSELL_PEPTIDE_SLOTS): string[] {
  const inBasket = new Set(basket.map((l) => l.merchandiseId));
  const candidates: string[] = [];
  for (const l of basket) candidates.push(...(UPSELL_RELATED[slugOf(l.merchandiseId)] || []));
  candidates.push(...UPSELL_BESTSELLERS);
  const out: string[] = [];
  const usedProducts = new Set<string>();
  for (const id of candidates) {
    if (out.length >= slots) break;
    const [slug, variantId] = id.split("::");
    const product = getProduct(slug);
    if (!product || isRetiredProductSlug(slug) || slug === CHECKOUT_ADDON.slug) continue;
    if (!product.variants.some((v) => v.id === variantId)) continue;
    if (inBasket.has(id) || out.includes(id) || usedProducts.has(slug)) continue;
    if (!UPSELL_IN_STOCK[id]) continue;
    out.push(id);
    usedProducts.add(slug);
  }
  return out;
}

type Card = { id: string; title: string; price: number; img: string };

function cardFor(id: string): Card | null {
  const [slug, variantId] = id.split("::");
  const product = getProduct(slug);
  if (!product) return null;
  const variant = getVariant(product, variantId);
  const title = slug === CHECKOUT_ADDON.slug ? `${product.name} (${variant.label.replace("mL", "ml")})` : `${product.name} ${variant.label}`;
  return { id, title, price: variant.price, img: product.img };
}

/** "People also usually buy this" for the navy order summary: bacteriostatic water first, then up to two peptides.
 *  `addedHere` are the lines the customer added from these cards; they stay on screen as "Added ✓" with a Remove link. */
export function CheckoutUpsells({ lines, addedHere, onAdd, onRemove }: {
  lines: CheckoutLine[]; addedHere: string[]; onAdd: (id: string) => void; onRemove: (id: string) => void;
}) {
  if (!UPSELL_ENABLED || lines.length === 0) return null;
  const base = lines.filter((l) => !addedHere.includes(l.merchandiseId)); // suggestions are chosen from what was there before
  const ids: string[] = [];
  const bacOk = CHECKOUT_ADDON.enabled && CHECKOUT_ADDON.inStock && (!hasBacWater(base));
  if (bacOk) ids.push(addonLineId);
  ids.push(...addedHere.filter((id) => id !== addonLineId && !ids.includes(id)).slice(0, UPSELL_PEPTIDE_SLOTS));
  const peptides = pickPeptideSuggestions(base).filter((id) => !ids.includes(id));
  for (const id of peptides) if (ids.filter((x) => x !== addonLineId).length < UPSELL_PEPTIDE_SLOTS) ids.push(id);
  const cards = ids.map(cardFor).filter((c): c is Card => Boolean(c));
  if (!cards.length) return null;
  return (
    <section className="sc-xsell" aria-label="People also usually buy this">
      <h3 className="sc-xsell-title">People also usually buy this</h3>
      <p className="sc-xsell-note">For laboratory research use only.</p>
      <ul className="sc-xsell-list">
        {cards.map((c) => {
          const added = lines.some((l) => l.merchandiseId === c.id);
          return (
            <li key={c.id} className={`sc-xsell-card ${added ? "sc-xsell-added" : ""}`}>
              <span className="sc-xsell-thumb"><img src={c.img} alt="" width={40} height={40} loading="lazy" /></span>
              <span className="sc-xsell-text"><b>{c.title}</b><span className="sc-xsell-price">{fmt(c.price)}</span></span>
              {added ? (
                <span className="sc-xsell-actions">
                  <span className="sc-xsell-done" aria-live="polite">Added ✓</span>
                  <button type="button" className="sc-xsell-remove" onClick={() => onRemove(c.id)}>Remove</button>
                </span>
              ) : (
                <button type="button" className="sc-xsell-add" onClick={() => onAdd(c.id)} aria-label={`Add ${c.title}`}>Add</button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
