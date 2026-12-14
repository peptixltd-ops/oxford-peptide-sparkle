import { parsePhoneNumberFromString } from "libphonenumber-js";
import { medusa, listProducts, quoteShipping, getRegionId } from "@/lib/medusa";
import { PAY_BY_BANK_CODE } from "@/lib/pay-by-bank";
import { PUBLIC_BF_PROMO, isPublicBfPromoCode, previewSecretValid, publicBfPromoActive, resolvePublicBfPromoMode } from "@orp/config/bfcm-public-promo";

export type CheckoutLineIn = { merchandiseId: string; quantity: number };
export type CustomerIn = {
  name?: string; first_name?: string; last_name?: string; email: string; phone?: string;
  address1: string; address2?: string; city: string; postcode: string; country: string; region?: string;
};

type Cart = {
  id: string; email?: string; item_subtotal?: number; item_total?: number; subtotal?: number; total?: number; discount_total?: number; shipping_total?: number;
  items?: Array<{ id: string; title: string; variant_title?: string; product_handle?: string; thumbnail?: string; quantity: number; unit_price: number }>;
  shipping_methods?: Array<{ name: string; amount: number }>;
  shipping_address?: Record<string, string | null>;
  promotions?: Array<{ code?: string }>;
};

const CART_FIELDS = "*items,*promotions,*shipping_methods,*shipping_address";

function storefrontPromoActive() {
  const mode = resolvePublicBfPromoMode();
  const preview = mode === "preview" && previewSecretValid(process.env.BFCM_PUBLIC_PROMO_PREVIEW_SECRET, process.env);
  return publicBfPromoActive({ mode, preview });
}


function splitName(c: CustomerIn) {
  if (c.last_name) return { first: c.first_name || "", last: c.last_name };
  const parts = String(c.name || "").trim().split(/\s+/);
  return { first: parts.length > 1 ? parts.slice(0, -1).join(" ") : "", last: parts[parts.length - 1] || "" };
}

/** Builds a Medusa cart for exactly these lines, sets contact, address, codes and the chosen shipping method. */
export async function prepareCart(input: { lines: CheckoutLineIn[]; customer: CustomerIn; method: string; codes?: string[]; cartId?: string }) {
  const country = String(input.customer.country || "GB").toUpperCase();
  const lines = (input.lines || []).filter((l) => l && l.merchandiseId && l.quantity > 0);
  if (!lines.length) throw new Error("Your basket is empty.");
  const products = await listProducts();
  const created = await medusa<{ cart: Cart }>("/store/carts", { method: "POST", body: { region_id: getRegionId() } });
  const cartId = created.cart.id;
  for (const line of lines) {
    const [slug, variantId] = line.merchandiseId.split("::");
    const product = products.find((p: { handle: string }) => p.handle === slug) as any;
    const variant = product?.variants?.find((v: { title?: string; options?: Array<{ value: string }> }) =>
      v.title === variantId || v.options?.some((o) => o.value === variantId)) ||
      product?.variants?.find((v: { title?: string }) => String(v.title || "").toLowerCase().replace(/\s+/g, "-") === variantId.toLowerCase());
    if (!variant) throw new Error(`Product unavailable: ${slug} ${variantId}`);
    await medusa(`/store/carts/${cartId}/line-items`, { method: "POST", body: { variant_id: variant.id, quantity: line.quantity } });
  }
  const parsedPhone = parsePhoneNumberFromString(String(input.customer.phone || ""), country as any);
  if (!parsedPhone || !parsedPhone.isValid()) throw new Error("Please enter a valid phone number.");
  input.customer.phone = parsedPhone.number; // E.164 on shipping + billing address (and sent to NiftiPay)
  const { first, last } = splitName(input.customer);
  const address = {
    first_name: first, last_name: last, address_1: input.customer.address1, address_2: input.customer.address2 || undefined,
    city: input.customer.city, postal_code: input.customer.postcode, province: input.customer.region || undefined,
    country_code: country.toLowerCase(), phone: input.customer.phone || undefined,
  };
  await medusa(`/store/carts/${cartId}`, { method: "POST", body: { email: input.customer.email, shipping_address: address, billing_address: address } });
  // Codes don't combine (same as live): only one is applied, the most recently entered (typed beats saved).
  // While the public Black Friday offer is on, BLACKFRIDAY30 is applied automatically and
  // any other customer code is ignored so it cannot stack.
  const promoOn = storefrontPromoActive();
  if (promoOn) {
    await medusa(`/store/orp/public-promo`, { method: "POST", body: { cart_id: cartId } }).catch(() => undefined);
  } else {
    const all = (input.codes || []).filter(Boolean).map((c) => String(c).trim().toUpperCase()).filter((c) => c !== PAY_BY_BANK_CODE);
    const codes = all.length ? [all[all.length - 1]] : [];
    if (codes.length) await medusa(`/store/carts/${cartId}/promotions`, { method: "POST", body: { promo_codes: codes } }).catch(() => undefined);
  }
  const current = await medusa<{ cart: Cart }>(`/store/carts/${cartId}?fields=${CART_FIELDS}`);
  const appliedPublic = (current.cart.promotions || []).some((p) => isPublicBfPromoCode(p.code));
  const subtotal = appliedPublic
    ? Number(current.cart.item_total ?? Math.max(0, Number(current.cart.item_subtotal ?? 0) - Number(current.cart.discount_total ?? 0)))
    : Number(current.cart.item_subtotal ?? current.cart.subtotal ?? 0);
  const quote = quoteShipping(subtotal, country, country === "GB" ? input.method : "international", { publicPromo: appliedPublic });
  const options = await medusa<{ shipping_options: Array<{ id: string; name: string }> }>(`/store/shipping-options?cart_id=${cartId}`);
  const want = quote.method === "international" ? "international" : quote.method;
  const option = (options.shipping_options || []).find((o) => o.name.toLowerCase().includes(want));
  if (!option) throw new Error(`Shipping is not available to ${country}.`);
  await medusa(`/store/carts/${cartId}/shipping-methods`, { method: "POST", body: { option_id: option.id, data: { method: want } } });
  const cart = await medusa<{ cart: Cart }>(`/store/carts/${cartId}?fields=${CART_FIELDS}`);
  return cart.cart;
}

export async function getCart(cartId: string) {
  return (await medusa<{ cart: Cart }>(`/store/carts/${cartId}?fields=${CART_FIELDS}`)).cart;
}

/** Test mode only: the sandbox provider authorises 4242 4242 4242 4242 and declines everything else. */
export async function completeCart(cartId: string, card: string) {
  const number = String(card || "").replace(/\D/g, "");
  if (number !== "4242424242424242") {
    const err = new Error("Your card was declined. In test mode use 4242 4242 4242 4242.");
    (err as Error & { status?: number }).status = 402;
    throw err;
  }
  const collection = await medusa<{ payment_collection: { id: string } }>("/store/payment-collections", { method: "POST", body: { cart_id: cartId } });
  await medusa(`/store/payment-collections/${collection.payment_collection.id}/payment-sessions`, {
    method: "POST", body: { provider_id: "pp_sandbox_sandbox", data: { approved: true, last4: "4242" } },
  });
  const completed = await medusa<{ type: string; order?: { id: string; display_id?: number; email?: string; total?: number }; error?: unknown }>(`/store/carts/${cartId}/complete`, { method: "POST", body: {} });
  if (completed.type !== "order" || !completed.order) throw new Error("Payment was not completed.");
  return completed.order;
}


export type PaymentChoice = "sandbox" | "niftipay" | "wallid" | "squarecard";
const PROVIDERS: Record<PaymentChoice, string> = { sandbox: "pp_sandbox_sandbox", niftipay: "pp_niftipay_niftipay", wallid: "pp_wallid_wallid", squarecard: "pp_squarecard_squarecard" };

export async function paymentOptions() {
  try { return await medusa<Record<string, { provider_id: string; enabled: boolean; mode: string }>>("/store/payment-options"); }
  catch { return { sandbox: { provider_id: PROVIDERS.sandbox, enabled: false, mode: "sandbox" }, niftipay: { provider_id: PROVIDERS.niftipay, enabled: false, mode: "sandbox" }, wallid: { provider_id: PROVIDERS.wallid, enabled: false, mode: "sandbox" }, squarecard: { provider_id: PROVIDERS.squarecard, enabled: false, mode: "sandbox" } }; }
}

type CartForCard = Omit<Cart, "items"> & {
  tax_total?: number;
  items?: Array<{ id: string; title: string; product_title?: string; variant_title?: string; variant_sku?: string | null; product_handle?: string; quantity: number; unit_price: number }>;
};

/** Order lines for the card checkout session: lines + shipping must equal the total to the penny (the provider adds any rounding residue). */
function cardSessionData(cart: CartForCard, cartId: string, origin: string) {
  const toPence = (n: unknown) => Math.round(Number(n || 0) * 100);
  const lines = (cart.items || []).map((i) => {
    const unit = toPence(i.unit_price);
    return { name: [i.product_title || i.title, i.variant_title].filter(Boolean).join(" – "), sku: i.variant_sku || i.product_handle || "", quantity: i.quantity, unit_cents: unit, line_total_cents: unit * i.quantity };
  });
  const discount = toPence(cart.discount_total);
  if (discount > 0) lines.push({ name: (cart.promotions || []).map((p) => p.code).filter(Boolean).length ? `Discount (${(cart.promotions || []).map((p) => p.code).filter(Boolean).join(", ")})` : "Discount", sku: "DISCOUNT", quantity: 1, unit_cents: -discount, line_total_cents: -discount });
  const tax = toPence(cart.tax_total);
  const itemsPence = lines.reduce((s, l) => s + l.line_total_cents, 0);
  const shippingPence = toPence(cart.shipping_total);
  // Tax is a separate line only when it is not already inside the item prices.
  if (tax > 0 && itemsPence + shippingPence + tax === toPence(cart.total)) lines.push({ name: "Tax", sku: "TAX", quantity: 1, unit_cents: tax, line_total_cents: tax });
  return {
    order_ref: cartId,
    card_url: `${origin}/checkout/card?cart=${encodeURIComponent(cartId)}`,
    storefront_url: origin,
    cart: lines,
    shipping: Number(cart.shipping_total || 0),
    shipping_label: cart.shipping_methods?.[0]?.name || "Shipping",
  };
}

export type CardSession = {
  session_token: string; frame_url: string; pay_origin: string; amount: number; currency: string; expires_at: number;
  billing: { name: string; email: string; address1: string; address2: string; city: string; state: string; postcode: string; country: string };
};

function toCardSession(data: Record<string, unknown> | undefined, cart: Cart & { billing_address?: Record<string, string | null> }): CardSession | null {
  if (!data || typeof data.session_token !== "string" || typeof data.frame_url !== "string") return null;
  const a = (cart.billing_address || cart.shipping_address || {}) as Record<string, string | null>;
  return {
    session_token: data.session_token, frame_url: data.frame_url, pay_origin: String(data.pay_origin || ""), amount: Number(data.amount || 0), currency: String(data.currency || "gbp"), expires_at: Number(data.expires_at || 0),
    billing: {
      name: [a.first_name, a.last_name].filter(Boolean).join(" "), email: String(cart.email || ""), address1: String(a.address_1 || ""), address2: String(a.address_2 || ""), city: String(a.city || ""),
      state: String(a.province || ""), postcode: String(a.postal_code || ""), country: String(a.country_code || "gb").toUpperCase(),
    },
  };
}

/** The card checkout page's session: reuses the live one on the cart, otherwise (missing/expired/refresh) mints a new one. */
export async function cardSession(cartId: string, origin: string, refresh = false): Promise<CardSession> {
  const cart = (await medusa<{ cart: Cart & { billing_address?: Record<string, string | null>; payment_collection?: { payment_sessions?: Array<{ provider_id: string; data?: Record<string, unknown> }> } } }>(
    `/store/carts/${cartId}?fields=${CART_FIELDS},*billing_address,*payment_collection,*payment_collection.payment_sessions`)).cart;
  const existing = cart.payment_collection?.payment_sessions?.find((s) => s.provider_id === PROVIDERS.squarecard);
  const live = toCardSession(existing?.data, cart);
  const fresh = live && live.expires_at > Math.floor(Date.now() / 1000) + 45 && Math.round(live.amount * 100) === Math.round(Number(cart.total || 0) * 100);
  if (live && fresh && !refresh) return live;
  const r = await startPayment(cartId, "squarecard", "", origin);
  const made = toCardSession(r.session_data, cart);
  if (!made) throw new Error("Card checkout could not be started.");
  return made;
}

/** Starts payment. NiftiPay / Wallid return a hosted-page redirect; the card checkout returns our own /checkout/card page. The sandbox test card is not offered. */
export async function startPayment(cartId: string, choice: PaymentChoice, card: string, origin: string) {
  if (choice === "sandbox" || !PROVIDERS[choice]) throw Object.assign(new Error("This payment method is not available."), { status: 409 });
  const opts = await paymentOptions();
  if (!opts[choice]?.enabled) throw Object.assign(new Error("This payment method is not available."), { status: 409 });
  await applyPayByBankDiscount(cartId, choice === "wallid");
  const cart = await getCart(cartId) as Cart & { shipping_address?: { first_name?: string; last_name?: string; phone?: string; country_code?: string } };
  const a = cart.shipping_address || {};
  const collection = await medusa<{ payment_collection: { id: string } }>("/store/payment-collections", { method: "POST", body: { cart_id: cartId } });
  const returnUrl = `${origin}/checkout/return?cart=${encodeURIComponent(cartId)}`;
  const extra = choice === "squarecard" ? cardSessionData(cart as CartForCard, cartId, origin) : {};
  const res = await medusa<{ payment_collection: { payment_sessions?: { provider_id: string; data?: Record<string, unknown> & { redirect_url?: string } }[] } }>(
    `/store/payment-collections/${collection.payment_collection.id}/payment-sessions`,
    { method: "POST", body: { provider_id: PROVIDERS[choice], data: { return_url: returnUrl, cancel_url: `${origin}/checkout`, email: cart.email, first_name: a.first_name, last_name: a.last_name, phone: a.phone, country: a.country_code, ...extra } } },
  );
  const session = res.payment_collection.payment_sessions?.find((x) => x.provider_id === PROVIDERS[choice]);
  if (!session?.data?.redirect_url) throw new Error("Payment provider did not return a payment page.");
  return { redirect_url: session.data.redirect_url, session_data: session.data, cart_id: cartId, total: cart.total, discount_total: cart.discount_total, item_subtotal: cart.item_subtotal, promotions: (cart.promotions || []).map((p) => p.code).filter(Boolean) };
}

/** Adds or removes the computed Pay by bank 5% item adjustment so the amount sent to Wallid/NiftiPay matches the checkout summary. */
async function applyPayByBankDiscount(cartId: string, enabled: boolean) {
  await medusa(`/store/orp/pay-by-bank`, { method: "POST", body: { cart_id: cartId, enabled } });
}

/** Called from the return page: completes the cart once the provider reports the payment as paid. */
export async function finalizeCart(cartId: string) {
  const r = await medusa<{ type: string; order?: { id: string; display_id?: number } }>(`/store/carts/${cartId}/complete`, { method: "POST", body: {} }).catch(() => null);
  return r?.type === "order" && r.order ? r.order : null;
}


/** Validates one discount code against a throwaway Medusa cart holding these lines. Throws with a customer-safe message. */
export async function quoteDiscount(lines: CheckoutLineIn[], rawCode: string) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (code === PAY_BY_BANK_CODE) throw new Error("This saving is applied automatically when you choose Pay by bank.");
  if (storefrontPromoActive() && !isPublicBfPromoCode(code)) throw new Error(PUBLIC_BF_PROMO.rejectMessage);
  if (!/^[A-Z0-9_-]{1,40}$/.test(code)) throw new Error("Enter a valid discount code.");
  const valid = (lines || []).filter((l) => l && l.merchandiseId && l.quantity > 0);
  if (!valid.length) throw new Error("Add something to your basket first.");
  const products = await listProducts();
  const created = await medusa<{ cart: Cart }>("/store/carts", { method: "POST", body: { region_id: getRegionId() } });
  const cartId = created.cart.id;
  for (const line of valid) {
    const [slug, variantId] = line.merchandiseId.split("::");
    const product = products.find((p: { handle: string }) => p.handle === slug) as any;
    const variant = product?.variants?.find((v: { title?: string; options?: Array<{ value: string }> }) =>
      v.title === variantId || v.options?.some((o) => o.value === variantId)) ||
      product?.variants?.find((v: { title?: string }) => String(v.title || "").toLowerCase().replace(/\s+/g, "-") === String(variantId).toLowerCase());
    if (variant) await medusa(`/store/carts/${cartId}/line-items`, { method: "POST", body: { variant_id: variant.id, quantity: line.quantity } });
  }
  try {
    await medusa(`/store/carts/${cartId}/promotions`, { method: "POST", body: { promo_codes: [code] } });
  } catch {
    throw new Error(`"${code}" isn't a valid discount code.`);
  }
  const cart = await getCart(cartId);
  const applied = (cart.promotions || []).some((p) => String(p.code || "").toUpperCase() === code);
  const discount = Math.round(Number(cart.discount_total || 0) * 100) / 100;
  if (!applied || !(discount > 0)) throw new Error(`"${code}" can't be used with the items in your basket.`);
  return { code, discount };
}
