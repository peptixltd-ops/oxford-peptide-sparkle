"use client";

import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckoutShell, OrderSummary } from "@/components/checkout/shopify-checkout";
import { previewPayByBank } from "@/lib/pay-by-bank";
import { trackAddPaymentInfo } from "@/lib/tracking";
import "@/components/checkout/checkout.css";

/* Card step: the card fields live in a small iframe served by the payments site. This page hands it the
   session and the billing details with postMessage, tells it to charge when the buyer clicks Pay, and
   then goes to /checkout/return, where the server confirms the payment before the order is placed.
   Card numbers never touch this site. */

type Session = {
  session_token: string; frame_url: string; pay_origin: string; amount: number; currency: string; expires_at: number;
  billing: { name: string; email: string; address1: string; address2: string; city: string; state: string; postcode: string; country: string };
};

const fmt = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);
const CHARGE_TIMEOUT_MS = 120_000;
const MIN_VERIFY_HEIGHT = 560;
const MAX_HEIGHT = 760;

function CardInner() {
  const cartId = useSearchParams()?.get("cart") || "";
  const router = useRouter();
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [cart, setCart] = useState<any>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [frameReady, setFrameReady] = useState(false);
  const [height, setHeight] = useState(240);
  const [stage, setStage] = useState<"" | "tokenize" | "verify" | "charge">("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finished = useRef(false);

  const loadSession = useCallback(async (refresh = false) => {
    const r = refresh
      ? await fetch("/api/checkout/card", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart_id: cartId }) })
      : await fetch(`/api/checkout/card?cart=${encodeURIComponent(cartId)}`);
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Card checkout is unavailable right now.");
    setSession(d as Session);
    return d as Session;
  }, [cartId]);

  useEffect(() => {
    if (!cartId) { setError("Checkout session not found."); return; }
    fetch(`/api/checkout/complete?cart=${encodeURIComponent(cartId)}`).then((r) => r.json()).then((d) => d.cart ? setCart(d.cart) : setError(d.error || "Checkout session not found."));
    loadSession().catch((e) => setError(e instanceof Error ? e.message : "Card checkout is unavailable right now."));
  }, [cartId, loadSession]);

  const send = useCallback((m: Record<string, unknown>) => {
    if (!frame.current?.contentWindow || !session) return;
    frame.current.contentWindow.postMessage(m, session.pay_origin);
  }, [session]);

  const goConfirm = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    if (timer.current) clearTimeout(timer.current);
    try { sessionStorage.removeItem("orp_checkout_lines"); } catch { /* ignore */ }
    router.replace(`/checkout/return?cart=${encodeURIComponent(cartId)}`);
  }, [cartId, router]);

  useEffect(() => {
    if (!session) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== session.pay_origin) return;
      const m = e.data || {};
      if (typeof m.type !== "string" || !m.type.startsWith("maef-")) return;
      if (m.type === "maef-ready") setFrameReady(true);
      if (m.type === "maef-size" && Number(m.h) > 0) setHeight(Math.min(MAX_HEIGHT, Math.max(stage === "verify" ? MIN_VERIFY_HEIGHT : 120, Number(m.h))));
      if (m.type === "maef-stage") { setStage(m.stage); if (m.stage === "verify") setHeight((h) => Math.max(h, MIN_VERIFY_HEIGHT)); }
      if (m.type === "maef-result") {
        if (m.status === "approved" || m.status === "review") { goConfirm(); return; }
        if (timer.current) clearTimeout(timer.current);
        setPending(false); setStage("");
        setError(m.status === "declined" ? "Your card was declined. Please check the details or try another card." : "The payment could not be completed. Please try again.");
      }
      if (m.type === "maef-error") {
        if (timer.current) clearTimeout(timer.current);
        if (m.reason === "charge-timeout") { goConfirm(); return; }
        setPending(false); setStage("");
        const text: Record<string, string> = {
          "not-ready": "The card form is still loading. Please try again in a moment.",
          "card-invalid": "Please check your card details.",
          "verify-cancelled": "The bank verification was cancelled. Please try again.",
          "verify-timeout": "The bank verification timed out. Please try again.",
          network: "A network problem interrupted the payment. Please try again.",
        };
        setError(text[String(m.reason)] || "The payment could not be completed. Please try again.");
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [session, stage, goConfirm]);

  async function pay(e: FormEvent) {
    e.preventDefault();
    if (!session || !frameReady || pending) return;
    setError(""); setPending(true);
    let s = session;
    try {
      if (s.expires_at * 1000 < Date.now() + 30_000) s = await loadSession(true); // sessions last 10 minutes
    } catch (err) {
      setPending(false); setError(err instanceof Error ? err.message : "Card checkout is unavailable right now."); return;
    }
    if (cart) trackAddPaymentInfo((cart.items || []).map((i: any) => ({ merchandiseId: `${i.product_handle}::${i.variant_title}`, quantity: i.quantity })), { total: Number(cart.total), shippingTier: cart.shipping_methods?.[0]?.name, paymentType: "card" });
    const b = s.billing;
    const billing = { name: b.name, email: b.email, address1: b.address1, address2: b.address2, city: b.city, state: b.state, postcode: b.postcode, country: b.country };
    frame.current?.contentWindow?.postMessage({ type: "maef-init", amount: s.amount, sessionToken: s.session_token, billing, hideButton: true }, s.pay_origin);
    frame.current?.contentWindow?.postMessage({ type: "maef-charge" }, s.pay_origin);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { send({ type: "maef-abort" }); goConfirm(); }, CHARGE_TIMEOUT_MS);
  }

  const items = (cart?.items || []).map((i: any) => ({ name: i.product_title || i.title, variant: i.variant_title || "", quantity: i.quantity, price: Number(i.unit_price) * i.quantity, image: i.thumbnail || `/products/${i.product_handle}.webp` }));
  const ship = cart?.shipping_methods?.[0];
  const a = cart?.shipping_address || {};
  const itemSub = Number(cart?.item_subtotal ?? cart?.subtotal ?? 0);
  const shipAmt = Number(cart?.shipping_total ?? ship?.amount ?? 0);
  const preview = cart ? previewPayByBank({ itemSubtotal: itemSub, discountTotal: Number(cart.discount_total) || 0, shipping: shipAmt, promotions: cart.promotions, wallidSelected: false }) : null;
  const total = session?.amount ?? preview?.total ?? Number(cart?.total ?? 0);
  const summary = cart ? <OrderSummary items={items} subtotal={itemSub} discounts={preview!.discounts} shippingLabel={ship?.name || "Shipping"} shipping={shipAmt} total={total} /> : null;

  return (
    <CheckoutShell summary={summary} total={cart ? total : undefined}>
      <form onSubmit={pay}>
        <section className="sc-section">
          <div className="sc-review">
            <div><span>Contact</span><p>{cart?.email}</p><a className="sc-link sc-small" href="/cart">Change</a></div>
            <div><span>Ship to</span><p>{[a.address_1, a.address_2, a.city, a.postal_code, String(a.country_code || "").toUpperCase()].filter(Boolean).join(", ")}</p><a className="sc-link sc-small" href="/cart">Change</a></div>
            <div><span>Shipping</span><p>{ship ? `${ship.name} · ${Number(ship.amount) === 0 ? "FREE" : fmt(Number(ship.amount))}` : ""}</p></div>
            <div><span>Payment</span><p>Card</p><a className="sc-link sc-small" href={`/checkout/pay?cart=${encodeURIComponent(cartId)}`}>Change</a></div>
          </div>
        </section>
        <section className="sc-section">
          <h2>Card details</h2>
          <p className="sc-muted">All transactions are secure and encrypted. Your bank may ask you to confirm the payment.</p>
          <div className="sc-box" style={{ padding: 0, overflow: "hidden", minHeight: frameReady ? undefined : 120, position: "relative" }}>
            {!frameReady && !error && <p className="sc-muted" style={{ padding: 16, margin: 0 }}>Loading secure card form…</p>}
            {session && (
              <iframe ref={frame} src={session.frame_url} title="Card details" allow="payment *" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                style={{ display: frameReady ? "block" : "none", width: "100%", height, border: 0 }} />
            )}
          </div>
          {stage === "verify" && <p className="sc-muted" style={{ marginTop: 8 }}>Confirm the payment with your bank in the box above.</p>}
        </section>
        {error && <p role="alert" className="sc-error">{error}</p>}
        <button type="submit" className="sc-pay-now" disabled={pending || !frameReady || !session || !cart}>
          {pending ? (stage === "verify" ? "Waiting for your bank…" : "Processing…") : `Pay ${cart ? fmt(total) : "now"}`}
        </button>
      </form>
    </CheckoutShell>
  );
}

export default function CardPage() {
  return <Suspense fallback={null}><CardInner /></Suspense>;
}
