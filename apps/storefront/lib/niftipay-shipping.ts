import { z } from "zod";

export const shippingMethodSchema = z.enum(["express", "standard"]).default("standard");
export type NiftiPayShippingMethod = z.infer<typeof shippingMethodSchema>;

/** Pre-discount subtotal; shared preview rules, independently applied by the server. */
export function niftiPayShipping(subtotal: number, country: string, method: NiftiPayShippingMethod = "standard") {
  if (country === "RU" || country === "BY") throw new Error("Shipping to Russia and Belarus is not available.");
  if (country !== "GB") return 15;
  if (method === "express") return subtotal >= 20 ? 0 : 5.99;
  return subtotal >= 12 ? 0 : 3.99;
}

export function niftiPayShippingTitle(country: string, method: NiftiPayShippingMethod) {
  return country !== "GB" ? "International Shipping" : method === "standard" ? "Standard Shipping (Royal Mail Tracked 24)" : "Express Shipping (Royal Mail priority)";
}