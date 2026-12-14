/** Plain shipping copy for the public policy and FAQ. Promo window only changes the UK Standard paid rate. */

export const SHIPPING_COPY_NORMAL =
  "UK Standard delivery (Royal Mail Tracked 24, next working day) is £3.99, or free on orders of £15 or more. UK Express delivery (priority Royal Mail) is £5.99, or free on orders of £15 or more. International delivery is a flat £15 regardless of order value, excluding Russia and Belarus.";

export const SHIPPING_COPY_PROMO_STANDARD =
  "Until 1 December 2026 at 00:01 UK time, UK Standard delivery (Royal Mail Tracked 24, next working day) is £4.99, or free when the order value after the 30% BLACKFRIDAY30 discount is £15 or more. The 5% Pay by bank saving does not change that threshold.";

export const SHIPPING_COPY_PROMO_OTHER =
  "UK Express delivery (priority Royal Mail) is £5.99, or free on orders of £15 or more, measured after the 30% discount. International delivery remains a flat £15, excluding Russia and Belarus.";

export const SHIPPING_COPY_PROMO_AFTER =
  "From 1 December 2026 at 00:01 UK time, UK Standard is £3.99, or free on orders of £15 or more; UK Express remains £5.99, or free on orders of £15 or more; international delivery remains a flat £15.";

export const FREE_UK_DELIVERY_SHORT =
  "Free UK delivery on orders of £15 or more (Standard and Express)";

export const CART_SHIPPING_NOTE_NORMAL =
  "UK Standard (Tracked 24): £3.99, or free on orders of £15 or more. UK Express (priority): £5.99, or free on orders of £15 or more. International delivery: flat £15.";

export const CART_SHIPPING_NOTE_PROMO =
  "UK Standard (Tracked 24): £4.99 until 1 December 2026 00:01 UK time, then £3.99. UK Express (priority): £5.99. Both are free on orders of £15 or more after the 30% discount. International delivery: flat £15.";

export function shippingFaqAnswer(promoActive: boolean) {
  if (!promoActive) return SHIPPING_COPY_NORMAL;
  return `${SHIPPING_COPY_PROMO_STANDARD} ${SHIPPING_COPY_PROMO_OTHER} ${SHIPPING_COPY_PROMO_AFTER}`;
}

export function cartShippingNote(promoActive: boolean) {
  return promoActive ? CART_SHIPPING_NOTE_PROMO : CART_SHIPPING_NOTE_NORMAL;
}
