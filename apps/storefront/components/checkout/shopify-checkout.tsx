"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { CardBox, fetchCardSession, type CardBoxHandle } from "@/components/checkout/card-box";
import { ExpressCheckout, useResetOnReturn } from "@/components/checkout/express-checkout";
import { CheckoutUpsells, fmt as fmtMoney, hasBacWater, slugOf, strengthOptions, variantOf } from "@/components/checkout/bac-water-addon";
import { trackStoreAddToCart } from "@/lib/first-party-analytics";
import { getProduct, getVariant } from "@/lib/products";
import { CHECKOUT_ADDON } from "@/lib/checkout-upsell";
import { COUNTRIES } from "@/lib/niftipay-customer";
import { niftiPayShipping, niftiPayShippingTitle, type NiftiPayShippingMethod } from "@/lib/niftipay-shipping";
import { buildNiftiPaySummary } from "@/lib/niftipay-summary";
import { CHECKOUT_LINES_KEY, type CheckoutLine } from "@/lib/shopify";
import { trackBeginCheckoutLines, trackAddShippingInfo, trackAddPaymentInfo } from "@/lib/tracking";
import { checkDiscount } from "@/lib/discount-code";
import { PhoneField, isDialCountry, toE164 } from "@/components/checkout/phone-field";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";
import { PAY_BY_BANK_LABEL, previewPayByBank, UK_BANKS } from "@/lib/pay-by-bank";
import { PUBLIC_BF_PROMO, goodsAfterPublicBfPromo, isPublicBfPromoCode, publicBfPromoDiscount } from "@orp/config/bfcm-public-promo";
import { usePublicBfPromo } from "@/lib/bfcm-public-promo";

/* Layout and copy follow the live Shopify checkout (checkout.oxfordresearchpeptides.com):
   centred logo bar, white form column, navy order-summary column. Payment is the
   Medusa sandbox provider only. */

const fmt = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);
function reportStoreAdd(slug: string, variantId: string, quantity: number) {
  const product = getProduct(slug);
  const variant = product ? getVariant(product, variantId) : undefined;
  trackStoreAddToCart({
    product_id: slug,
    variant_id: variantId,
    quantity,
    value: Math.round(((variant?.price || 0) * quantity) * 100) / 100,
  });
}
const CUSTOMER_KEY = "orp_niftipay_customer_v1";
const MAX_QTY = 20;

export function readCheckoutLines(): { lines: CheckoutLine[]; codes: string[] } {
  try {
    const handoff = JSON.parse(sessionStorage.getItem(CHECKOUT_LINES_KEY) || "null");
    if (handoff && Array.isArray(handoff.lines)) return { lines: handoff.lines, codes: handoff.codes || [] };
  } catch { /* ignore */ }
  try {
    const items = JSON.parse(localStorage.getItem("orp_cart_v2") || "[]") as Array<{ slug: string; variantId: string; qty: number }>;
    const lines = items.map((i) => ({ merchandiseId: `${i.slug}::${i.variantId}`, quantity: i.qty }));
    const codes = items.some((i) => i.slug === "bacteriostatic-water") ? ["BACWATER2OFF"] : [];
    return { lines, codes };
  } catch { return { lines: [], codes: [] }; }
}

function Field({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`sc-field ${className}`}>
      <span className="sc-label">{label}</span>
      {children}
    </label>
  );
}

export function CheckoutShell({ children, summary, total, upsellMobile, mobileSummary, itemCount }: { children: ReactNode; summary: ReactNode; total?: number; upsellMobile?: ReactNode; mobileSummary?: ReactNode; itemCount?: number }) {
  // mobile-basket-20261213: on phones the basket list (mobileSummary) is open by default, above the "also buy" strip.
  const [open, setOpen] = useState(Boolean(mobileSummary));
  return (
    <div className={`sc-root ${open ? "sc-summary-open" : ""} ${mobileSummary ? "sc-has-msum" : ""}`}>
      <header className="sc-header">
        <a href="/" aria-label="Oxford Research Peptides"><img src="/brand/oxford-logo.webp" alt="Oxford Research Peptides" className="sc-logo" /></a>
      </header>
      <button type="button" className="sc-mobile-toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span>Order summary{mobileSummary && itemCount ? <em className="sc-mobile-count"> · {itemCount} {itemCount === 1 ? "item" : "items"}</em> : null} {open ? "⌃" : "⌄"}</span>{total !== undefined && <b>{fmt(total)}</b>}
      </button>
      {mobileSummary && open && <div className="sc-msum">{mobileSummary}</div>}
      {upsellMobile && <div className="sc-xsell-mobile">{upsellMobile}</div>}
      <div className="sc-grid">
        <main className="sc-main" id="main-content">{children}
          <footer className="sc-footer"><a href="/refund-policy">Refund policy</a><a href="/shipping-policy">Shipping</a><a href="/privacy-policy">Privacy policy</a><a href="/terms">Terms of service</a></footer>
        </main>
        <aside className={`sc-aside ${open ? "sc-aside-open" : ""}`}>{summary}</aside>
      </div>
    </div>
  );
}

export function OrderSummary({ items, subtotal, discounts, shippingLabel, shipping, total, code, setCode, onApply, codeMsg, codePending, codeApplied, onQty, onVariant }: {
  items: Array<{ id?: string; name: string; variant: string; quantity: number; price: number; image: string }>;
  subtotal: number; discounts: Array<{ label: string; amount: number }>; shippingLabel: string; shipping: number | null; total: number;
  code?: string; setCode?: (v: string) => void; onApply?: () => void; codeMsg?: string; codePending?: boolean; codeApplied?: string;
  /** When given, each basket line shows − qty + and Remove controls. */
  onQty?: (id: string, qty: number) => void;
  /** When given (with onQty), the strength on each basket line can be changed. */
  onVariant?: (id: string, toVariantId: string) => void;
}) {
  return (
    <div className="sc-summary">
      <ul className="sc-items">
        {items.map((it) => (
          <li key={it.name + it.variant} className="sc-item">
            <span className="sc-thumb"><img src={it.image} alt="" /><span className="sc-badge">{it.quantity}</span></span>
            <span className="sc-item-name">{it.name}
              {(() => {
                const product = it.id ? getProduct(slugOf(it.id)) : undefined;
                const opts = product && onVariant ? strengthOptions(product, variantOf(it.id!)) : [];
                return opts.length > 1 ? (
                  <select className="sc-strength" aria-label={`Strength for ${it.name}`} value={variantOf(it.id!)} onChange={(e) => onVariant!(it.id!, e.target.value)}>
                    {opts.map((v) => <option key={v.id} value={v.id}>{`${v.label} · ${fmtMoney(v.price)}`}</option>)}
                  </select>
                ) : <small>{it.variant}</small>;
              })()}
              {onQty && it.id && (
                <span className="sc-qty">
                  <span className="sc-qty-btns" role="group" aria-label={`Quantity of ${it.name} ${it.variant}`}>
                    <button type="button" onClick={() => onQty(it.id!, it.quantity - 1)} disabled={it.quantity <= 1} aria-label="Decrease quantity">−</button>
                    <output aria-live="polite">{it.quantity}</output>
                    <button type="button" onClick={() => onQty(it.id!, it.quantity + 1)} disabled={it.quantity >= MAX_QTY} aria-label="Increase quantity">+</button>
                  </span>
                  <button type="button" className="sc-qty-remove" onClick={() => onQty(it.id!, 0)}>Remove</button>
                </span>
              )}
            </span>
            <span className="sc-item-price">{fmt(it.price)}</span>
          </li>
        ))}
      </ul>
      {setCode && (
        <div className="sc-discount">
          <input placeholder="Discount code" value={code || ""} onChange={(e) => setCode(e.target.value)} aria-label="Discount code"
            autoCapitalize="characters" autoComplete="off" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onApply?.(); } }} />
          <button type="button" onClick={onApply} disabled={!code || codePending}>{codePending ? "…" : "Apply"}</button>
        </div>
      )}
      {setCode && (codeMsg || codeApplied) && (
        <p className={codeMsg ? "sc-error" : "sc-muted"} role={codeMsg ? "alert" : undefined} style={{ margin: "6px 0 0", fontSize: 13 }}>
          {codeMsg || `${codeApplied} applied`}
        </p>
      )}
      <dl className="sc-totals">
        <div><dt>Subtotal</dt><dd>{fmt(subtotal)}</dd></div>
        {discounts.map((d) => <div key={d.label} className={d.label === PAY_BY_BANK_LABEL ? "sc-bank-off" : undefined}><dt>{d.label}</dt><dd>−{fmt(d.amount)}</dd></div>)}
        <div><dt>{shippingLabel}</dt><dd>{shipping === null ? "Enter shipping address" : shipping === 0 ? "FREE" : fmt(shipping)}</dd></div>
        <div className="sc-total"><dt>Total</dt><dd><small>GBP</small> {fmt(total)}</dd></div>
      </dl>
    </div>
  );
}

type SummaryItem = { id?: string; name: string; variant: string; quantity: number; price: number; image: string };

/** mobile-basket-20261213: compact basket for phones (shown above the "People also usually buy this" strip). Read-only lines
 *  with thumbnail, name, strength, quantity and line price, small qty controls, then subtotal, shipping and total. */
const MOBILE_LINES_SHOWN = 3;
export function MobileBasket({ items, subtotal, discounts, shippingLabel, shipping, total, code, setCode, onApply, codeMsg, codePending, codeApplied, onQty }: {
  items: SummaryItem[]; subtotal: number; discounts: Array<{ label: string; amount: number }>; shippingLabel: string; shipping: number | null; total: number;
  code?: string; setCode?: (v: string) => void; onApply?: () => void; codeMsg?: string; codePending?: boolean; codeApplied?: string;
  onQty?: (id: string, qty: number) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const prevCount = useRef(items.length);
  // A newly added line (for example from the "also buy" cards) opens the full list so the customer sees it land.
  useEffect(() => { if (prevCount.current > 0 && items.length > prevCount.current) setShowAll(true); prevCount.current = items.length; }, [items.length]);
  const many = items.length > MOBILE_LINES_SHOWN;
  const shown = many && !showAll ? items.slice(0, MOBILE_LINES_SHOWN) : items;
  return (
    <div className="sc-mb" data-testid="mobile-basket">
      <ul className="sc-mb-items">
        {shown.map((it) => (
          <li key={it.name + it.variant} className="sc-mb-item">
            <span className="sc-mb-thumb"><img src={it.image} alt="" width={48} height={48} /></span>
            <span className="sc-mb-info">
              <span className="sc-mb-top"><b className="sc-mb-name">{it.name}</b><span className="sc-mb-price">{fmt(it.price)}</span></span>
              <span className="sc-mb-sub">
                <span className="sc-mb-var">{it.variant ? `${it.variant} · ` : ""}Qty {it.quantity}</span>
                {onQty && it.id && (
                  <span className="sc-mb-ctl">
                    <span className="sc-mb-step" role="group" aria-label={`Quantity of ${it.name} ${it.variant}`}>
                      <button type="button" onClick={() => onQty(it.id!, it.quantity - 1)} disabled={it.quantity <= 1} aria-label="Decrease quantity">−</button>
                      <button type="button" onClick={() => onQty(it.id!, it.quantity + 1)} disabled={it.quantity >= MAX_QTY} aria-label="Increase quantity">+</button>
                    </span>
                    <button type="button" className="sc-mb-remove" onClick={() => onQty(it.id!, 0)} aria-label={`Remove ${it.name}`}>Remove</button>
                  </span>
                )}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {many && (
        <button type="button" className="sc-mb-more" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
          {showAll ? "Show fewer items" : `Show all items (${items.length})`}
        </button>
      )}
      {setCode && (
        showCode || codeApplied || codeMsg ? (
          <div className="sc-mb-code">
            <div className="sc-discount">
              <input placeholder="Discount code" value={code || ""} onChange={(e) => setCode(e.target.value)} aria-label="Discount code"
                autoCapitalize="characters" autoComplete="off" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onApply?.(); } }} />
              <button type="button" onClick={onApply} disabled={!code || codePending}>{codePending ? "…" : "Apply"}</button>
            </div>
            {(codeMsg || codeApplied) && <p className={codeMsg ? "sc-error" : "sc-muted"} role={codeMsg ? "alert" : undefined}>{codeMsg || `${codeApplied} applied`}</p>}
          </div>
        ) : <button type="button" className="sc-mb-codelink" onClick={() => setShowCode(true)}>Have a discount code?</button>
      )}
      <dl className="sc-mb-totals">
        <div><dt>Subtotal</dt><dd>{fmt(subtotal)}</dd></div>
        {discounts.map((d) => <div key={d.label}><dt>{d.label}</dt><dd>−{fmt(d.amount)}</dd></div>)}
        <div><dt>{shippingLabel}</dt><dd>{shipping === null ? "Enter shipping address" : shipping === 0 ? "FREE" : fmt(shipping)}</dd></div>
        <div className="sc-mb-total"><dt>Total</dt><dd><small>GBP</small> {fmt(total)}</dd></div>
      </dl>
    </div>
  );
}

export type PayChoice = "niftipay" | "wallid" | "squarecard" | "sandbox";
type PayOpts = Record<string, { enabled: boolean; mode: string }>;

export function usePaymentOptions() {
  const [opts, setOpts] = useState<PayOpts | null>(null);
  useEffect(() => { fetch("/api/checkout/complete?options=1").then((r) => r.json()).then(setOpts).catch(() => setOpts({ sandbox: { enabled: true, mode: "sandbox" } })); }, []);
  return opts;
}

const LOGO = (src: string, alt: string, w = 34) => <img src={src} alt={alt} width={w} height={20} style={{ height: 20, width: w, objectFit: "contain" }} />;

export type CardHooks = { cardRef: RefObject<CardBoxHandle | null>; onCardReady: (ready: boolean) => void; onCardStage: (stage: string) => void };

/** Payment section: card first and preselected (the card box opens under it as the page loads, before the payment options
 *  have even answered), then Pay by bank (Wallid). Apple Pay / Google Pay live in the express block at the top. NiftiPay withdrawn 2026-12-04. */
export function PaymentBox({ choice, setChoice, opts, card }: { choice: PayChoice; setChoice: (c: PayChoice) => void; opts: PayOpts | null; card: CardHooks }) {
  const off = (k: string) => !opts?.[k]?.enabled;
  const row = (k: PayChoice, title: ReactNode, logos: ReactNode, body: ReactNode) => (
    <div className={`sc-pay-opt ${choice === k ? "sc-pay-opt-on" : ""} ${off(k) ? "sc-pay-opt-off" : ""}`}>
      <label className="sc-pay-head">
        <input type="radio" name="payment" value={k} checked={choice === k} disabled={off(k)} onChange={() => setChoice(k)} />
        <strong>{title}</strong><span className="sc-cards">{logos}</span>
      </label>
      {choice === k && <div className="sc-pay-body">{body}</div>}
    </div>
  );
  return (
    <section className="sc-section">
      <h2>Payment</h2>
      <p className="sc-muted">All transactions are secure and encrypted.</p>
      <div className="sc-pay">
        {(opts === null || !off("squarecard")) && row("squarecard", <>Credit or debit card</>,
          <>{LOGO("/payments/visa.svg", "Visa")}{LOGO("/payments/mastercard.svg", "Mastercard", 28)}</>,
          <>
            <p className="sc-muted" style={{ margin: 0 }}>Enter your card details below, then click “Pay now”. Your bank may ask you to confirm the payment.</p>
            <CardBox ref={card.cardRef} onReady={card.onCardReady} onStage={card.onCardStage} />
          </>)}
        {row("wallid", <>Pay by bank{off("wallid") && <small className="sc-unavail"> · not yet enabled on staging</small>}</>,
          LOGO("/payments/paybybank.svg", "Pay by bank", 80),
          <>
            <p className="sc-banks-note">Works with all major UK banks</p>
            <ul className="sc-banks">
              {UK_BANKS.map((b) => (
                <li key={b.slug}><img src={`/payments/banks/${b.slug}.svg`} alt={b.name} width={72} height={28} /></li>
              ))}
              <li className="sc-banks-more">+ and more</li>
            </ul>
            <p className="sc-muted">After clicking “Pay now”, you will be redirected to Wallid to approve the payment in your banking app.</p>
          </>)}
      </div>
    </section>
  );
}

/** Card is the default (and assumed available until the options say otherwise, so its box starts loading at once); then Pay by bank. */
function useChoice(opts: PayOpts | null): [PayChoice, (c: PayChoice) => void] {
  const [c, setC] = useState<PayChoice>("squarecard");
  useEffect(() => { if (!opts) return; if (opts.squarecard?.enabled) setC("squarecard"); else if (opts.wallid?.enabled) setC("wallid"); }, [opts]);
  return [c, setC];
}

/** POST to complete; sandbox returns an order, real providers return a redirect (hosted page, or our /checkout/card for the card box). */
async function pay(cartId: string, provider: PayChoice, card: string) {
  const r = await fetch("/api/checkout/complete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart_id: cartId, card, provider }) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "Payment failed.");
  return d as { redirect_url?: string; order_id?: string; display_id?: number };
}

/** The card box charges the basket's card session in place; the return page then confirms and places the order. */
async function payOnPage(cartId: string, cardRef: RefObject<CardBoxHandle | null>): Promise<{ redirect: string }> {
  const s = await fetchCardSession(cartId);
  const box = cardRef.current;
  const r = box ? await box.charge(s) : { ok: false as const, error: "The card form is still loading. Please try again in a moment." };
  if (!r.ok) throw new Error(r.error);
  try { sessionStorage.removeItem(CHECKOUT_LINES_KEY); } catch { /* ignore */ }
  return { redirect: `/checkout/return?cart=${encodeURIComponent(cartId)}` };
}

/** Pay-now label: pending state names the bank step while a 3-D Secure check runs in the card box. */
function payLabel(pending: boolean, stage: string, total?: string) {
  if (pending) return stage === "verify" ? "Waiting for your bank…" : "Processing…";
  return total ? `Pay ${total}` : "Pay now";
}

function useCardHooks(): CardHooks & { cardReady: boolean; cardStage: string } {
  const cardRef = useRef<CardBoxHandle | null>(null);
  const [cardReady, setCardReady] = useState(false);
  const [cardStage, setCardStage] = useState("");
  const onCardReady = useCallback((r: boolean) => setCardReady(r), []);
  const onCardStage = useCallback((s: string) => setCardStage(s), []);
  return { cardRef, onCardReady, onCardStage, cardReady, cardStage };
}

const PAYMENT_TYPE: Record<PayChoice, string> = { wallid: "pay_by_bank", squarecard: "card", niftipay: "card", sandbox: "card" };

/** Full one-page checkout used by "Pay by bank", Buy Now and /checkout. */
export function FullCheckout() {
  const router = useRouter();
  const [lines, setLines] = useState<CheckoutLine[]>([]);
  const [codes, setCodes] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [dial, setDialState] = useState<CountryCode>("GB");
  const dialManual = useRef(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const setDial = (cc: CountryCode, manual: boolean) => { if (manual) dialManual.current = true; setDialState(cc); };
  const [v, setV] = useState({ email: "", country: "GB", first: "", last: "", address1: "", address2: "", city: "", postcode: "", phone: "" });
  useEffect(() => { // default dial code from the visitor's IP country (server-side lookup, falls back to GB)
    fetch("/api/geo").then((r) => r.json()).then((g) => { if (!dialManual.current && isDialCountry(g?.country)) setDialState(g.country); }).catch(() => {});
  }, []);
  useEffect(() => { if (!dialManual.current && isDialCountry(v.country)) setDialState(v.country); }, [v.country]);
  const phoneE164 = toE164(v.phone, dial);
  const [method, setMethod] = useState<NiftiPayShippingMethod>("standard");
  const [card, setCard] = useState("");
  const payOpts = usePaymentOptions();
  const [choice, setChoice] = useChoice(payOpts);
  const { cardReady, cardStage, ...cardHooks } = useCardHooks();
  const promo = usePublicBfPromo();
  const [code, setCode] = useState("");
  const savedCodeRef = useRef<string>("");
  useEffect(() => { if (ready && lines.length && savedCodeRef.current) { if (promo.active) { savedCodeRef.current = ""; return; } const c = savedCodeRef.current; savedCodeRef.current = ""; applyCode(c); } }, [ready, lines, promo.active]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!promo.active) return;
    savedCodeRef.current = "";
    if (codeQuote && !isPublicBfPromoCode(codeQuote.code)) setCodeQuote(null);
  }, [promo.active]); // eslint-disable-line react-hooks/exhaustive-deps
  const [codeQuote, setCodeQuote] = useState<{ code: string; discount: number } | null>(null);
  const [codeMsg, setCodeMsg] = useState("");
  const [codePending, setCodePending] = useState(false);
  async function applyCode(raw = code) {
    const c = String(raw || "").trim().toUpperCase();
    if (!c) return;
    if (promo.active && isPublicBfPromoCode(c)) {
      setCodeMsg("");
      setCode("");
      return;
    }
    setCodePending(true); setCodeMsg("");
    try {
      const q = await checkDiscount(c, lines);
      if (promo.active) {
        // Server should have rejected this; never replace the automatic 30%.
        setCodeMsg(promo.rejectMessage);
        setCode("");
        return;
      }
      setCodeQuote(q); setCode(q.code);
      try { localStorage.setItem("orp_discount", JSON.stringify({ code: q.code, expires: Date.now() + 2592000000 })); } catch { /* ignore */ }
    } catch (err) {
      if (!promo.active) setCodeQuote(null);
      setCodeMsg(err instanceof Error ? err.message : "Code not valid");
    } finally { setCodePending(false); }
  }
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  useResetOnReturn(() => setPending(false));
  /** Basket edits made on this page (qty controls and the "People also usually buy this" cards). They are saved back to the
   *  browser's basket so a refresh shows the same thing, and the bac water offer code follows whether bac water is in the order. */
  const [addedHere, setAddedHere] = useState<string[]>([]);
  function commitLines(next: CheckoutLine[]) {
    setLines(next);
    setCodes((c) => (hasBacWater(next) ? (c.includes(CHECKOUT_ADDON.code) ? c : [...c, CHECKOUT_ADDON.code]) : c.filter((x) => x !== CHECKOUT_ADDON.code)));
    try {
      if (sessionStorage.getItem(CHECKOUT_LINES_KEY)) {
        const h = JSON.parse(sessionStorage.getItem(CHECKOUT_LINES_KEY) || "{}");
        sessionStorage.setItem(CHECKOUT_LINES_KEY, JSON.stringify({ ...h, lines: next }));
      } else {
        localStorage.setItem("orp_cart_v2", JSON.stringify(next.map((l) => { const [slug, variantId] = l.merchandiseId.split("::"); return { slug, variantId, qty: l.quantity }; })));
      }
    } catch { /* storage unavailable */ }
  }
  function setLineQty(id: string, qty: number) {
    const prev = lines.find((l) => l.merchandiseId === id);
    const nextQty = qty <= 0 ? 0 : Math.min(qty, MAX_QTY);
    if (prev && nextQty > prev.quantity) {
      const [slug, variantId] = id.split("::");
      if (slug && variantId) reportStoreAdd(slug, variantId, nextQty - prev.quantity);
    }
    commitLines(qty <= 0 ? lines.filter((l) => l.merchandiseId !== id) : lines.map((l) => (l.merchandiseId === id ? { ...l, quantity: Math.min(qty, MAX_QTY) } : l)));
  }
  /** Change a basket line's strength (keeps the quantity; merges if that strength is already in the basket). */
  function swapVariant(slug: string, fromVariantId: string, toVariantId: string) {
    const from = `${slug}::${fromVariantId}`, to = `${slug}::${toVariantId}`;
    if (from === to) return;
    const src = lines.find((l) => l.merchandiseId === from);
    if (!src) return;
    const dest = lines.find((l) => l.merchandiseId === to);
    commitLines(dest
      ? lines.filter((l) => l.merchandiseId !== from).map((l) => (l.merchandiseId === to ? { ...l, quantity: Math.min(l.quantity + src.quantity, MAX_QTY) } : l))
      : lines.map((l) => (l.merchandiseId === from ? { ...l, merchandiseId: to } : l)));
  }
  function addSuggestion(slug: string, variantId: string) {
    setAddedHere((a) => (a.includes(slug) ? a : [...a, slug]));
    const id = `${slug}::${variantId}`;
    if (!lines.some((l) => l.merchandiseId === id)) reportStoreAdd(slug, variantId, 1);
    commitLines([...lines.filter((l) => l.merchandiseId !== id), { merchandiseId: id, quantity: 1 }]);
  }
  function removeProduct(slug: string) {
    commitLines(lines.filter((l) => slugOf(l.merchandiseId) !== slug));
  }

  useEffect(() => {
    const r = readCheckoutLines();
    setLines(r.lines); setCodes(r.codes); setReady(true);
    if (r.lines.length) trackBeginCheckoutLines(r.lines);
    try {
      const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY) || "null");
      if (saved) {
        const parts = String(saved.name || "").split(" ");
        setV((cur) => ({ ...cur, email: saved.email || "", country: saved.country || "GB", first: parts.slice(0, -1).join(" "), last: parts.slice(-1)[0] || "", address1: saved.address1 || "", address2: saved.address2 || "", city: saved.city || "", postcode: saved.postcode || "", phone: (() => { const p = saved.phone ? parsePhoneNumberFromString(String(saved.phone)) : undefined; if (p?.country) { dialManual.current = true; setDialState(p.country); return p.nationalNumber; } return saved.phone || ""; })() }));
      }
      const d = JSON.parse(localStorage.getItem("orp_discount") || "null"); if (d?.code) { setCode(d.code); savedCodeRef.current = d.code; }
    } catch { /* ignore */ }
  }, []);

  const base = useMemo(() => buildNiftiPaySummary(lines, 0, { skipBacOffer: promo.active }), [lines, promo.active]);
  const hasAddress = Boolean(v.address1 && v.city && v.postcode);
  const promoOff = promo.active ? publicBfPromoDiscount(base.subtotal) : 0;
  const goodsForShip = promo.active ? goodsAfterPublicBfPromo(base.subtotal) : base.subtotal;
  let shipping: number | null = null;
  let shipErr = "";
  try { shipping = niftiPayShipping(goodsForShip, v.country, method, { publicPromo: promo.active }); } catch (e) { shipErr = e instanceof Error ? e.message : "Unavailable"; }
  if (v.country === "NO") shipErr = "Shipping to Norway is not available.";
  const baseSummary = buildNiftiPaySummary(lines, hasAddress && shipping !== null ? shipping : 0, { skipBacOffer: promo.active });
  // A valid code replaces the automatic bac water offer (codes don't combine), same as the server.
  // While BLACKFRIDAY30 is on, it is shown automatically and other codes cannot replace it.
  const priced = promo.active
    ? { ...baseSummary, discounts: [{ label: PUBLIC_BF_PROMO.label, amount: promoOff }],
      total: Math.round((Math.max(0, baseSummary.subtotal - promoOff) + baseSummary.shipping) * 100) / 100 }
    : codeQuote ? { ...baseSummary, discounts: [{ label: `Discount (${codeQuote.code})`, amount: codeQuote.discount }],
    total: Math.round((Math.max(0, baseSummary.subtotal - codeQuote.discount) + baseSummary.shipping) * 100) / 100 } : baseSummary;
  const otherOff = priced.discounts.reduce((sum, d) => sum + d.amount, 0);
  const summary = priced; // no payment-method discount
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((cur) => ({ ...cur, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!phoneE164) { setPhoneTouched(true); setError(v.phone.trim() ? "Please enter a valid phone number." : "Please enter your phone number."); document.getElementById("sc-phone-input")?.focus(); return; }
    setError(""); setPending(true);
    const stepExtras = { total: summary.total, shippingTier: v.country === "GB" ? (method === "express" ? "UK Express" : "UK Standard") : "International", paymentType: PAYMENT_TYPE[choice], coupon: codeQuote?.code };
    trackAddShippingInfo(lines, stepExtras);
    trackAddPaymentInfo(lines, stepExtras);
    try {
      const customer = { first_name: v.first, last_name: v.last, name: `${v.first} ${v.last}`.trim(), email: v.email, phone: phoneE164, address1: v.address1, address2: v.address2, city: v.city, postcode: v.postcode, country: v.country };
      const prep = await fetch("/api/checkout/prepare", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines, customer, shippingMethod: method, discountCodes: promo.active ? [PUBLIC_BF_PROMO.code] : [...codes, ...(codeQuote ? [codeQuote.code] : [])] }) });
      const p = await prep.json();
      if (!prep.ok) throw new Error(p.error || "Could not prepare your order.");
      if (choice === "squarecard") {
        const { redirect } = await payOnPage(p.cart_id, cardHooks.cardRef);
        router.replace(redirect);
        return;
      }
      const d = await pay(p.cart_id, choice, card);
      if (d.redirect_url) { window.location.href = d.redirect_url; return; }
      try { localStorage.removeItem("orp_cart_v2"); sessionStorage.removeItem(CHECKOUT_LINES_KEY); } catch { /* ignore */ }
      router.push(`/checkout/success?order=${d.display_id || d.order_id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed"); setPending(false);
    }
  }

  const summaryEl = <OrderSummary items={summary.items} subtotal={summary.subtotal} discounts={summary.discounts}
    shippingLabel={v.country === "GB" ? "Shipping" : "Shipping"} shipping={hasAddress && shipping !== null ? shipping : null} total={summary.total} code={code} setCode={setCode}
    onApply={() => applyCode()} codeMsg={codeMsg} codePending={codePending} codeApplied={codeQuote?.code} onQty={setLineQty} onVariant={(id, to) => swapVariant(slugOf(id), variantOf(id), to)} />;
  const upsellEl = <CheckoutUpsells lines={lines} addedHere={addedHere} onAdd={addSuggestion} onSwap={swapVariant} onRemove={removeProduct} />;
  const summaryWithUpsell = <>{summaryEl}{upsellEl}</>;
  const mobileEl = <MobileBasket items={summary.items} subtotal={summary.subtotal} discounts={summary.discounts}
    shippingLabel="Shipping" shipping={hasAddress && shipping !== null ? shipping : null} total={summary.total} code={code} setCode={setCode}
    onApply={() => applyCode()} codeMsg={codeMsg} codePending={codePending} codeApplied={codeQuote?.code} onQty={setLineQty} />;

  if (ready && !lines.length) {
    return <CheckoutShell summary={<div className="sc-summary" />}><section className="sc-section"><h2>Your basket is empty</h2><p><a className="sc-link" href="/shop">Back to the shop</a></p></section></CheckoutShell>;
  }

  return (
    <CheckoutShell summary={summaryWithUpsell} total={summary.total} upsellMobile={upsellEl} mobileSummary={mobileEl} itemCount={summary.items.reduce((n, i) => n + i.quantity, 0)}>
      <form onSubmit={submit} noValidate={false}>
        {payOpts?.squarecard?.enabled && lines.length > 0 && (
          <ExpressCheckout lines={lines} codes={promo.active ? [PUBLIC_BF_PROMO.code] : [...codes, ...(codeQuote ? [codeQuote.code] : [])]} total={summary.total} onError={setError} />
        )}
        <section className="sc-section">
          <div className="sc-head-row"><h2>Contact</h2><a className="sc-link sc-small" href="/account">Sign in</a></div>
          <Field label="Email"><input type="email" name="email" autoComplete="email" placeholder="Email" value={v.email} onChange={set("email")} required /></Field>
          <label className="sc-check"><input type="checkbox" defaultChecked /> Get restock alerts and members-only offers.</label>
        </section>
        <section className="sc-section">
          <h2>Delivery</h2>
          <Field label="Country/Region" className="sc-select">
            <select name="country" autoComplete="country" value={v.country} onChange={set("country")}>
              {COUNTRIES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
            </select>
          </Field>
          <div className="sc-row">
            <Field label="First name (optional)"><input name="given-name" autoComplete="given-name" placeholder="First name (optional)" value={v.first} onChange={set("first")} /></Field>
            <Field label="Last name"><input name="family-name" autoComplete="family-name" placeholder="Last name" value={v.last} onChange={set("last")} required /></Field>
          </div>
          <Field label="Address"><input name="address-line1" autoComplete="address-line1" placeholder="Address" value={v.address1} onChange={set("address1")} required /></Field>
          <Field label="Apartment, suite, etc. (optional)"><input name="address-line2" autoComplete="address-line2" placeholder="Apartment, suite, etc. (optional)" value={v.address2} onChange={set("address2")} /></Field>
          <div className="sc-row">
            <Field label="City"><input name="address-level2" autoComplete="address-level2" placeholder="City" value={v.city} onChange={set("city")} required /></Field>
            <Field label="Postcode"><input name="postal-code" autoComplete="postal-code" placeholder="Postcode" value={v.postcode} onChange={set("postcode")} required /></Field>
          </div>
          <div onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPhoneTouched(true); }}>
            <PhoneField country={dial} onCountry={(cc) => setDial(cc, true)} value={v.phone} onChange={(ph) => setV((cur) => ({ ...cur, phone: ph }))} showError={phoneTouched} />
          </div>
          <label className="sc-check"><input type="checkbox" /> Save this information for next time</label>
          <label className="sc-check"><input type="checkbox" /> Text me with news and offers</label>
        </section>
        <section className="sc-section">
          <h3>Shipping method</h3>
          {!hasAddress ? <div className="sc-placeholder">Enter your shipping address to view available shipping methods.</div>
            : shipErr ? <div className="sc-placeholder">{shipErr}</div>
            : v.country !== "GB" ? (
              <div className="sc-options"><label className="sc-option sc-option-on"><input type="radio" checked readOnly /> <span>{niftiPayShippingTitle(v.country, method)}</span><b>{fmt(15)}</b></label></div>
            ) : (
              <div className="sc-options">
                {(["standard", "express"] as const).map((m) => {
                  const amt = niftiPayShipping(goodsForShip, "GB", m, { publicPromo: promo.active });
                  return (
                    <label key={m} className={`sc-option ${method === m ? "sc-option-on" : ""}`}>
                      <input type="radio" name="shipping" checked={method === m} onChange={() => setMethod(m)} />
                      <span>{m === "standard" ? "Standard" : "Express"}<small>{m === "standard" ? "Royal Mail Tracked 24 · next working day" : "Priority Royal Mail"}</small></span>
                      <b>{amt === 0 ? "FREE" : fmt(amt)}</b>
                    </label>
                  );
                })}
              </div>
            )}
        </section>
        <PaymentBox choice={choice} setChoice={setChoice} opts={payOpts} card={cardHooks} />
        <section className="sc-section">
          <h3>Billing address</h3>
          <div className="sc-options">
            <label className="sc-option sc-option-on"><input type="radio" name="billing" defaultChecked /> <span>Same as shipping address</span></label>
            <label className="sc-option"><input type="radio" name="billing" disabled /> <span>Use a different billing address</span></label>
          </div>
        </section>
        {error && <p role="alert" className="sc-error">{error}</p>}
        <button type="submit" className="sc-pay-now" disabled={pending || Boolean(shipErr) || (choice === "squarecard" && !cardReady)}>{payLabel(pending, cardStage)}</button>
              </form>
    </CheckoutShell>
  );
}

/** Medusa cart items -> checkout line ids (`handle::size`) for tracking. */
function cartToLines(cart: { items?: Array<{ product_handle?: string; variant_title?: string; quantity: number }> }) {
  return (cart.items || []).map((i) => ({ merchandiseId: `${i.product_handle}::${i.variant_title}`, quantity: i.quantity }));
}

/** Card path after the delivery-details modal: review + test payment, like the live NiftiPay pay screen. */
export function PayStep({ cartId }: { cartId: string }) {
  const router = useRouter();
  const [cart, setCart] = useState<any>(null);
  const [card, setCard] = useState("");
  const payOpts = usePaymentOptions();
  const [choice, setChoice] = useChoice(payOpts);
  const { cardReady, cardStage, ...cardHooks } = useCardHooks();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  useResetOnReturn(() => setPending(false));
  useEffect(() => {
    fetch(`/api/checkout/complete?cart=${encodeURIComponent(cartId)}`).then((r) => r.json()).then((d) => d.cart ? setCart(d.cart) : setError(d.error || "Checkout session not found."));
  }, [cartId]);
  const items = (cart?.items || []).map((i: any) => ({ name: i.product_title || i.title, variant: i.variant_title || "", quantity: i.quantity, price: Number(i.unit_price) * i.quantity, image: i.thumbnail || `/products/${i.product_handle}.webp` }));
  const ship = cart?.shipping_methods?.[0];
  const a = cart?.shipping_address || {};
  async function submitPay(e: FormEvent) {
    e.preventDefault(); setPending(true); setError("");
    if (cart) trackAddPaymentInfo(cartToLines(cart), { total: Number(cart.total), shippingTier: ship?.name, paymentType: PAYMENT_TYPE[choice] });
    if (choice === "squarecard") {
      try {
        const { redirect } = await payOnPage(cartId, cardHooks.cardRef);
        router.replace(redirect);
      } catch (err) { setError(err instanceof Error ? err.message : "Payment failed."); setPending(false); }
      return;
    }
    let d;
    try { d = await pay(cartId, choice, card); } catch (err) { setError(err instanceof Error ? err.message : "Payment failed."); setPending(false); return; }
    if (d.redirect_url) { window.location.href = d.redirect_url; return; }
    try { localStorage.removeItem("orp_cart_v2"); } catch { /* ignore */ }
    router.push(`/checkout/success?order=${d.display_id || d.order_id}`);
  }
  const itemSub = Number(cart?.item_subtotal ?? cart?.subtotal ?? 0);
  const shipAmt = Number(cart?.shipping_total ?? ship?.amount ?? 0);
  const preview = cart ? previewPayByBank({ itemSubtotal: itemSub, discountTotal: Number(cart.discount_total) || 0, shipping: shipAmt, promotions: cart.promotions, wallidSelected: choice === "wallid" }) : null;
  const summary = cart ? <OrderSummary items={items} subtotal={itemSub} discounts={preview!.discounts}
    shippingLabel={ship?.name || "Shipping"} shipping={shipAmt} total={preview!.total} /> : null;
  return (
    <CheckoutShell summary={summary} total={preview ? preview.total : undefined}
      mobileSummary={cart ? <MobileBasket items={items} subtotal={itemSub} discounts={preview!.discounts} shippingLabel={ship?.name || "Shipping"} shipping={shipAmt} total={preview!.total} /> : undefined}
      itemCount={cart ? items.reduce((n: number, i: { quantity: number }) => n + i.quantity, 0) : undefined}>
      <form onSubmit={submitPay}>
        <section className="sc-section">
          <div className="sc-review">
            <div><span>Contact</span><p>{cart?.email}</p><a className="sc-link sc-small" href="/cart">Change</a></div>
            <div><span>Ship to</span><p>{[a.address_1, a.address_2, a.city, a.postal_code, String(a.country_code || "").toUpperCase()].filter(Boolean).join(", ")}</p><a className="sc-link sc-small" href="/cart">Change</a></div>
            <div><span>Shipping</span><p>{ship ? `${ship.name} · ${Number(ship.amount) === 0 ? "FREE" : fmt(Number(ship.amount))}` : ""}</p></div>
          </div>
        </section>
        <PaymentBox choice={choice} setChoice={setChoice} opts={payOpts} card={cardHooks} />
        {error && <p role="alert" className="sc-error">{error}</p>}
        <button type="submit" className="sc-pay-now" disabled={pending || !cart || (choice === "squarecard" && !cardReady)}>{payLabel(pending, cardStage)}</button>
      </form>
    </CheckoutShell>
  );
}
