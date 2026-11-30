import { z } from "zod";

export const shippingMethodSchema = z.enum(["express", "standard"]).default("standard");
export type NiftiPayShippingMethod = z.infer<typeof shippingMethodSchema>;

/** Goods total used for the shipping quote. During the public promo, pass the amount AFTER 30% (and before Pay by bank). */
export function niftiPayShipping(subtotal: number, country: string, method: NiftiPayShippingMethod = "standard", opts: { publicPromo?: boolean } = {}) {
  if (country === "RU" || country === "BY") throw new Error("Shipping to Russia and Belarus is not available.");
  if (country !== "GB") return 15;
  if (method === "express") return subtotal >= 15 ? 0 : 5.99;
  if (opts.publicPromo) return subtotal >= 15 ? 0 : 4.99;
  return subtotal >= 15 ? 0 : 3.99;
}

export function niftiPayShippingTitle(country: string, method: NiftiPayShippingMethod) {
  return country !== "GB" ? "International Shipping" : method === "standard" ? "Standard Shipping (Royal Mail Tracked 24)" : "Express Shipping (Royal Mail priority)";
}
