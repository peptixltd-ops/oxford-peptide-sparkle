"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import "@/components/checkout/checkout.css";
import { stashPurchase } from "@/lib/tracking";

function ReturnInner() {
  const cart = useSearchParams().get("cart") || "";
  const router = useRouter();
  const [msg, setMsg] = useState("Confirming your payment…");
  useEffect(() => {
    let tries = 0; let stop = false;
    const tick = async () => {
      if (stop) return;
      const r = await fetch("/api/checkout/finalize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart_id: cart }) });
      if (r.status === 200) {
        const d = await r.json();
        stashPurchase(d.tracking);
        try { localStorage.removeItem("orp_cart_v2"); sessionStorage.removeItem("orp_checkout_lines"); } catch { /* ignore */ }
        router.replace(`/checkout/success?order=${d.display_id || d.order_id}`); return;
      }
      if (++tries > 40) { setMsg("We haven't received confirmation from your payment provider yet. If you completed payment, your order will be confirmed shortly by email."); return; }
      setTimeout(tick, 3000);
    };
    tick();
    return () => { stop = true; };
  }, [cart, router]);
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
