"use client";

import { useEffect, useRef, useState } from "react";
import { useWalletKind, WALLET_NAME } from "@/components/checkout/card-box";
import type { CheckoutLine } from "@/lib/shopify";

/* Express checkout at the top of the page: one wallet button per device (Apple Pay on iPhone/iPad, Google Pay elsewhere).
   Tapping it makes a basket for the lines priced with UK standard delivery and sends the buyer to the payments site's
   express page, whose sheet collects the delivery address and charges; the return page then places the order. */

/* The wallet and Pay-by-bank buttons hand the visitor to another page. When they come back with the browser's Back
   button the page is restored from the back-forward cache with its old state, so the button would stay greyed out
   ("Opening Google Pay…") until a refresh. pageshow fires on that restore; clear the busy flag there. */
export function useResetOnReturn(reset: () => void) {
  const fn = useRef(reset); fn.current = reset;
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) fn.current(); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
}

const fmt = (n: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

export function ExpressCheckout({ lines, codes, total, onError }: { lines: CheckoutLine[]; codes: string[]; total: number; onError: (m: string) => void }) {
  const kind = useWalletKind();
  const [pending, setPending] = useState(false);
  useResetOnReturn(() => setPending(false));
  if (!kind) return null;
  async function go() {
    if (pending) return;
    setPending(true); onError("");
    try {
      const r = await fetch("/api/checkout/express", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines, discountCodes: codes }) });
      const d = await r.json();
      if (!r.ok || !d.wallet_url) throw new Error(d.error || "Express checkout is unavailable right now.");
      window.location.href = d.wallet_url;
    } catch (err) {
      onError(err instanceof Error ? err.message : "Express checkout is unavailable right now.");
      setPending(false);
    }
  }
  const name = WALLET_NAME[kind];
  return (
    <section className="sc-express" aria-label="Express checkout">
      <p className="sc-express-title"><span>Express checkout</span></p>
      <button type="button" className={`sc-express-btn ${kind === "apple_pay" ? "sc-express-apple" : "sc-express-google"} ${pending ? "sc-express-busy" : ""}`} onClick={go} disabled={pending} aria-label={`Pay ${fmt(total)} with ${name}`}>
        {kind === "apple_pay" ? (
          <span className="sc-express-mark"><span className="sc-express-applelogo" aria-hidden="true"></span>Pay</span>
        ) : (
          <span className="sc-express-mark"><img src="/payments/gpay-dark.svg" alt="" width={56} height={22} aria-hidden="true" /></span>
        )}
      </button>
      <p className="sc-express-note">{pending ? "Opening " + name + "…" : "Delivery address and contact details come from your wallet. UK standard delivery."}</p>
      <div className="sc-express-or"><span>OR</span></div>
    </section>
  );
}
