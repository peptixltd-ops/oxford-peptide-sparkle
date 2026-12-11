"use client";

import { CHECKOUT_ADDON } from "@/lib/checkout-upsell";
import { getProduct, getVariant } from "@/lib/products";
import type { CheckoutLine } from "@/lib/shopify";

const fmt = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

export const addonLineId = `${CHECKOUT_ADDON.slug}::${CHECKOUT_ADDON.variantId}`;

/** True when any bacteriostatic water line (any size) is already in the checkout. */
export const hasBacWater = (lines: CheckoutLine[]) => lines.some((l) => l.merchandiseId.split("::")[0] === CHECKOUT_ADDON.slug);

/** "People also usually buy this" card for the navy order summary. Hidden if switched off, out of stock,
 *  the checkout is empty, or bac water was already in the basket before checkout (then it just shows as a normal line). */
export function BacWaterAddon({ lines, onToggle, addedHere = false, className = "" }: { lines: CheckoutLine[]; onToggle: (on: boolean) => void; addedHere?: boolean; className?: string }) {
  const product = getProduct(CHECKOUT_ADDON.slug);
  if (!CHECKOUT_ADDON.enabled || !CHECKOUT_ADDON.inStock || !product || lines.length === 0) return null;
  const variant = getVariant(product, CHECKOUT_ADDON.variantId);
  const added = lines.some((l) => l.merchandiseId === addonLineId);
  // Already in the basket before checkout (any size): hide, unless the customer added it from this card.
  if (hasBacWater(lines) && !addedHere) return null;
  return (
    <section className={`sc-xsell ${className}`} aria-label="People also usually buy this">
      <h3 className="sc-xsell-title">People also usually buy this</h3>
      <div className={`sc-xsell-card ${added ? "sc-xsell-added" : ""}`}>
        <span className="sc-xsell-thumb"><img src={product.img} alt="" width={48} height={48} loading="lazy" /></span>
        <span className="sc-xsell-text">
          <b>Bacteriostatic Water ({variant.label.replace("mL", "ml")})</b>
          <small>Sterile 0.9% benzyl alcohol. For laboratory research use only.</small>
          <span className="sc-xsell-price">{fmt(variant.price)}</span>
        </span>
        {added ? (
          <span className="sc-xsell-actions">
            <span className="sc-xsell-done" aria-live="polite">Added ✓</span>
            <button type="button" className="sc-xsell-remove" onClick={() => onToggle(false)}>Remove</button>
          </span>
        ) : (
          <button type="button" className="sc-xsell-add" onClick={() => onToggle(true)}>Add</button>
        )}
      </div>
    </section>
  );
}
