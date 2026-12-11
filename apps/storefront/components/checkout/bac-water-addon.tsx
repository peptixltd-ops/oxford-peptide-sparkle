"use client";

import { CHECKOUT_ADDON } from "@/lib/checkout-upsell";
import { getProduct, getVariant } from "@/lib/products";
import type { CheckoutLine } from "@/lib/shopify";

const fmt = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

export const addonLineId = `${CHECKOUT_ADDON.slug}::${CHECKOUT_ADDON.variantId}`;

/** True when any bacteriostatic water line (any size) is already in the checkout. */
export const hasBacWater = (lines: CheckoutLine[]) => lines.some((l) => l.merchandiseId.split("::")[0] === CHECKOUT_ADDON.slug);

/** One-tick add-on box above the pay button. Hidden if switched off, out of stock, or bac water is already in the order. */
export function BacWaterAddon({ lines, onToggle }: { lines: CheckoutLine[]; onToggle: (on: boolean) => void }) {
  const product = getProduct(CHECKOUT_ADDON.slug);
  if (!CHECKOUT_ADDON.enabled || !CHECKOUT_ADDON.inStock || !product || lines.length === 0) return null;
  const variant = getVariant(product, CHECKOUT_ADDON.variantId);
  const ticked = lines.some((l) => l.merchandiseId === addonLineId);
  if (!ticked && hasBacWater(lines)) return null; // already added from the cart
  return (
    <label className={`sc-addon ${ticked ? "sc-addon-on" : ""}`}>
      <input type="checkbox" checked={ticked} onChange={(e) => onToggle(e.target.checked)} />
      <span className="sc-addon-thumb"><img src={product.img} alt="" width={44} height={44} loading="lazy" /></span>
      <span className="sc-addon-text">
        <b>Add Bacteriostatic Water ({variant.label.replace("mL", "ml")})</b>
        <small>Sterile 0.9% benzyl alcohol. For laboratory research use only.</small>
      </span>
      <span className="sc-addon-price">{fmt(variant.price)}</span>
    </label>
  );
}
