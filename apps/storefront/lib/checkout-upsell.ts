import { BAC_WATER_UPSELL } from "./shopify";

/**
 * One-tick add-on shown just above the pay button on /checkout.
 * Price comes from the catalogue (lib/products.ts, same as the Medusa variant: BA10 = £8.00).
 * Stock is not readable from the storefront (Medusa does not manage inventory; stock lives in Mintsoft),
 * so set `inStock` to false to hide the box when BA10 runs out. Set `enabled` to false to switch it off.
 */
export const CHECKOUT_ADDON = {
  enabled: true,
  inStock: true,
  slug: BAC_WATER_UPSELL.slug, // "bacteriostatic-water"
  variantId: "10mL", // Medusa SKU BA10
  code: BAC_WATER_UPSELL.code, // existing automatic £2 bac-water offer code
} as const;
