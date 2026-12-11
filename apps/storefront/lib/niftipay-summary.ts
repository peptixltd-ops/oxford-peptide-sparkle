import { getProduct, getVariant } from "./products";
import { BAC_WATER_UPSELL, type CheckoutLine } from "./shopify";

export type NiftiPaySummary = {
  items: { id: string; slug: string; name: string; variant: string; quantity: number; unitPrice: number; price: number; image: string }[];
  subtotal: number;
  discounts: { label: string; amount: number }[];
  shipping: number;
  total: number;
};

const pennies = (value: number) => Math.round(value * 100);

/** Same maths as the live card summary. Lines use `${slug}::${variantId}` ids on staging. */
export function buildNiftiPaySummary(lines: CheckoutLine[], shipping: number, opts: { skipBacOffer?: boolean } = {}): NiftiPaySummary {
  let bacDiscount = 0;
  const items = lines.flatMap((line) => {
    const [slug, variantId] = line.merchandiseId.split("::");
    const product = getProduct(slug);
    if (!product) return [];
    const variant = getVariant(product, variantId);
    if (!opts.skipBacOffer && slug === BAC_WATER_UPSELL.slug) bacDiscount += pennies(Math.min(variant.price, BAC_WATER_UPSELL.amountOff)) * line.quantity;
    return [{ id: line.merchandiseId, slug, name: product.name, variant: variant.label, quantity: line.quantity, unitPrice: variant.price,
      price: (pennies(variant.price) * line.quantity) / 100, image: product.img }];
  });
  const subtotal = items.reduce((sum, item) => sum + pennies(item.price), 0) / 100;
  const discounts = bacDiscount ? [{ label: "Bac water offer", amount: bacDiscount / 100 }] : [];
  const discount = discounts.reduce((sum, item) => sum + pennies(item.amount), 0);
  const total = (Math.max(0, pennies(subtotal) - discount) + pennies(shipping)) / 100;
  return { items, subtotal, discounts, shipping, total };
}
