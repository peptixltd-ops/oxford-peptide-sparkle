"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import "@/components/checkout/checkout.css";
import { stashPurchase } from "@/lib/tracking";

function ReturnInner() {
  const params = useSearchParams();
  const cart = params.get("cart") || "";
  const wallet = params.get("wallet") === "1"; // back from the Apple Pay / Google Pay express page
  const express = params.get("express") === "1"; // express button: the wallet supplied the address and email
  const router = useRouter();
  const [msg, setMsg] = useState("Confirming your payment…");
  const [giveUp, setGiveUp] = useState(false);
  const [need, setNeed] = useState<{ email: boolean; phone: boolean } | null>(null);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [emailSent, setEmailSent] = useState(0);
  useEffect(() => {
    let tries = 0; let stop = false; let settled = !express;
    const tick = async () => {
      if (stop) return;
      if (!settled) {
        // Express: write the wallet's contact onto the basket first; ask for an email only when the wallet gave none.
        const f = await fetch("/api/checkout/express/finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart_id: cart, email: email || undefined, phone: phone || undefined }) });
        const d = f.ok ? await f.json() : null;
        if (d && !d.paid && ++tries > 4) { setMsg("We didn't receive a completed payment from your wallet."); setGiveUp(true); return; }
        if (d && d.paid && (d.needEmail || d.needPhone)) { setNeed({ email: Boolean(d.needEmail), phone: Boolean(d.needPhone) }); setMsg("Payment received. One more detail for your delivery."); return; }
        if (d && d.paid) settled = true;
        if (!settled) { setTimeout(tick, 3000); return; }
      }
      const r = await fetch("/api/checkout/finalize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart_id: cart }) });
      if (r.status === 200) {
        const d = await r.json();
        stashPurchase(d.tracking);
        try { localStorage.removeItem("orp_cart_v2"); sessionStorage.removeItem("orp_checkout_lines"); } catch { /* ignore */ }
        router.replace(`/checkout/success?order=${d.display_id || d.order_id}`); return;
      }
      // The express page only comes back here after the wallet has answered, so a few tries is enough to tell "not paid" from "still settling".
      if (wallet && ++tries > 4) { setMsg("We didn't receive a completed payment from your wallet."); setGiveUp(true); return; }
      if (!wallet && ++tries > 40) { setMsg("We haven't received confirmation from your payment provider yet. If you completed payment, your order will be confirmed shortly by email."); return; }
      setTimeout(tick, 3000);
    };
    tick();
    return () => { stop = true; };
  }, [cart, wallet, express, router, emailSent]); // eslint-disable-line react-hooks/exhaustive-deps
  if (need) {
    const okEmail = !need.email || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
    const okPhone = !need.phone || (/^\+?[0-9 ()-]{7,24}$/.test(phone.trim()) && phone.replace(/\D/g, "").length >= 7);
    return (
      <section className="sc-section sc-box">
        <h2>{msg}</h2>
        <p className="sc-muted">{need.email && need.phone ? "We need an email for your order confirmation and a phone number for the courier." : need.email ? "Where should we send your order confirmation?" : "The courier needs a phone number to contact you about the delivery."}</p>
        <form onSubmit={(e) => { e.preventDefault(); if (!okEmail || !okPhone) return; setNeed(null); setMsg("Placing your order…"); setEmailSent((n) => n + 1); }}>
          {need.email && <label className="sc-field"><span className="sc-label">Email</span><input type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>}
          {need.phone && <label className="sc-field"><span className="sc-label">Phone</span><input type="tel" autoComplete="tel" inputMode="tel" placeholder="Phone (e.g. +44 7700 900123)" value={phone} onChange={(e) => setPhone(e.target.value)} required /></label>}
          <button type="submit" className="sc-pay-now" disabled={!okEmail || !okPhone}>Continue</button>
        </form>
      </section>
    );
  }
  if (giveUp) {
    return (
      <section className="sc-section sc-box">
        <h2>{msg}</h2>
        <p className="sc-muted">If you cancelled, nothing was charged. You can try again or choose another way to pay.</p>
        <a className="sc-pay-now" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }} href={`/checkout/pay?cart=${encodeURIComponent(cart)}`}>Back to payment</a>
      </section>
    );
  }
  return <section className="sc-section sc-box"><h2>{msg}</h2><p className="sc-muted">Please don't close this page.</p></section>;
}

export default function ReturnPage() {
  return (
    <div className="sc-root">
      <header className="sc-header"><a href="/"><img src="/brand/oxford-logo.webp" alt="Oxford Research Peptides" className="sc-logo" /></a></header>
      <main id="main-content" className="sc-thanks"><Suspense><ReturnInner /></Suspense></main>
    </div>
  );
}
