/** Pay by bank (Wallid) 5% payment-method discount. Applied server-side when Wallid is selected. */

export const PAY_BY_BANK_CODE = "PAYBYBANK5";
export const PAY_BY_BANK_RATE = 0; // 5% pay-by-bank discount withdrawn 2026-12-04
export const PAY_BY_BANK_LABEL = "Pay by bank discount";

/** 5% of the item total remaining after other discounts, in pounds. Shipping is not discounted. */
export function payByBankDiscount(itemTotalAfterOtherDiscounts: number) {
  const pence = Math.round(Number(itemTotalAfterOtherDiscounts || 0) * 100);
  if (pence <= 0) return 0;
  return Math.round(pence * PAY_BY_BANK_RATE) / 100;
}

/** Recover the Pay by bank portion from a combined discount_total when PAYBYBANK5 is already on the cart. */
export function splitPayByBankFromTotals(itemSubtotal: number, discountTotal: number) {
  const subPence = Math.round(Number(itemSubtotal || 0) * 100);
  const discPence = Math.round(Number(discountTotal || 0) * 100);
  for (let other = 0; other <= Math.max(0, discPence); other++) {
    const rem = Math.max(0, subPence - other);
    const bank = rem <= 0 ? 0 : Math.round(rem * PAY_BY_BANK_RATE);
    if (other + bank === discPence) return { other: other / 100, bank: bank / 100 };
  }
  return { other: Math.max(0, discPence) / 100, bank: 0 };
}

/** Client preview of summary discount lines and total for the current payment choice. */
export function previewPayByBank(input: {
  itemSubtotal: number;
  discountTotal: number;
  shipping: number;
  promotions?: Array<{ code?: string } | string>;
  wallidSelected: boolean;
  otherLabel?: string;
}) {
  const codes = (input.promotions || []).map((p) => String(typeof p === "string" ? p : p?.code || "").toUpperCase());
  const hasBank = codes.includes(PAY_BY_BANK_CODE);
  const otherCodes = codes.filter((c) => c && c !== PAY_BY_BANK_CODE);
  let other = Math.round(Number(input.discountTotal || 0) * 100) / 100;
  let bankOnCart = 0;
  if (hasBank) {
    const split = splitPayByBankFromTotals(input.itemSubtotal, input.discountTotal);
    other = split.other;
    bankOnCart = split.bank;
  }
  const label = input.otherLabel || (otherCodes.length === 1 ? `Discount (${otherCodes[0]})` : "Discount");
  const bankOff = input.wallidSelected ? (hasBank ? bankOnCart : payByBankDiscount(Math.max(0, Number(input.itemSubtotal || 0) - other))) : 0;
  const discounts = [
    ...(other > 0 ? [{ label, amount: other }] : []),
    ...(bankOff > 0 ? [{ label: PAY_BY_BANK_LABEL, amount: bankOff }] : []),
  ];
  const total = Math.round((Math.max(0, Number(input.itemSubtotal || 0) - other - bankOff) + Number(input.shipping || 0)) * 100) / 100;
  return { discounts, total, bankOff };
}

export const UK_BANKS = [
  { slug: "natwest", name: "NatWest" },
  { slug: "monzo", name: "Monzo" },
  { slug: "barclays", name: "Barclays" },
  { slug: "hsbc", name: "HSBC" },
  { slug: "lloyds", name: "Lloyds" },
  { slug: "santander", name: "Santander" },
  { slug: "nationwide", name: "Nationwide" },
  { slug: "halifax", name: "Halifax" },
  { slug: "revolut", name: "Revolut" },
  { slug: "starling", name: "Starling" },
] as const;
