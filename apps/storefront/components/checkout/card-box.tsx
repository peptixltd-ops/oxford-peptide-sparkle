"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";

/* Card box: the card fields live in a small iframe served by the payments site and sit right under the
   "Credit or debit card" option. The frame opens with a short-lived ticket the moment the option is picked
   (no basket needed yet); at "Pay now" the checkout hands it the payment session and the billing details with
   postMessage and tells it to charge. A bank check (3-D Secure) runs inside the same box. Card numbers never
   touch this site. */

export type CardSession = {
  session_token: string; frame_url: string; pay_origin: string; amount: number; amount_cents: number; currency: string; expires_at: number; wallet_url?: string;
  billing: { name: string; email: string; address1: string; address2: string; city: string; state: string; postcode: string; country: string };
};
type CardFrame = { frame_url: string; pay_origin: string };
export type ChargeResult = { ok: true } | { ok: false; error: string };
export type CardBoxHandle = { charge: (s: CardSession) => Promise<ChargeResult> };

const CHARGE_TIMEOUT_MS = 120_000;
const MIN_VERIFY_HEIGHT = 560;
const MAX_HEIGHT = 760;
const NOT_READY = "The card form is still loading. Please try again in a moment.";
const ERRORS: Record<string, string> = {
  "not-ready": NOT_READY,
  "card-invalid": "Please check your card details.",
  "verify-cancelled": "The bank verification was cancelled. Please try again.",
  "verify-timeout": "The bank verification timed out. Please try again.",
  network: "A network problem interrupted the payment. Please try again.",
};

/** The checkout's card session for a basket (mints one on the payments site when the basket has none). */
export async function fetchCardSession(cartId: string): Promise<CardSession> {
  const r = await fetch(`/api/checkout/card?cart=${encodeURIComponent(cartId)}`);
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "Card checkout is unavailable right now.");
  return d as CardSession;
}

/** One wallet per device, the same rule the express page applies: iPhone/iPad get Apple Pay, everything else Google Pay. */
export type WalletKind = "apple_pay" | "google_pay";
export function useWalletKind(): WalletKind | null {
  const [kind, setKind] = useState<WalletKind | null>(null);
  useEffect(() => {
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setKind(ios ? "apple_pay" : "google_pay");
  }, []);
  return kind;
}
export const WALLET_NAME: Record<WalletKind, string> = { apple_pay: "Apple Pay", google_pay: "Google Pay" };

export const CardBox = forwardRef<CardBoxHandle, { onReady?: (ready: boolean) => void; onStage?: (stage: string) => void }>(function CardBox({ onReady, onStage }, ref) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [cfg, setCfg] = useState<CardFrame | null>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [height, setHeight] = useState(120);
  const [stage, setStageState] = useState("");
  const stageRef = useRef("");
  const pending = useRef<{ resolve: (r: ChargeResult) => void; timer: ReturnType<typeof setTimeout> } | null>(null);

  useEffect(() => {
    let stop = false;
    fetch("/api/checkout/card").then(async (r) => {
      const d = await r.json();
      if (stop) return;
      if (!r.ok || !d.frame_url) throw new Error(d.error || "unavailable");
      setCfg({ frame_url: String(d.frame_url), pay_origin: String(d.pay_origin) });
    }).catch(() => { if (!stop) setError("Card payments are unavailable right now. Please choose another way to pay."); });
    return () => { stop = true; };
  }, []);

  useEffect(() => { onReady?.(ready); }, [ready, onReady]);
  useEffect(() => () => { onReady?.(false); }, [onReady]); // unmounted (another option picked) = not ready

  const setStage = useCallback((s: string) => { stageRef.current = s; setStageState(s); onStage?.(s); }, [onStage]);
  const finish = useCallback((r: ChargeResult) => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    clearTimeout(p.timer);
    setStage("");
    p.resolve(r);
  }, [setStage]);

  useEffect(() => {
    if (!cfg) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== cfg.pay_origin) return;
      const m = e.data || {};
      if (typeof m.type !== "string" || !m.type.startsWith("maef-")) return;
      if (m.type === "maef-ready") setReady(true);
      if (m.type === "maef-size" && Number(m.h) > 0) setHeight(Math.min(MAX_HEIGHT, Math.max(stageRef.current === "verify" ? MIN_VERIFY_HEIGHT : 120, Number(m.h))));
      if (m.type === "maef-stage") { setStage(String(m.stage || "")); if (m.stage === "verify") setHeight((h) => Math.max(h, MIN_VERIFY_HEIGHT)); }
      if (m.type === "maef-result") {
        if (m.status === "approved" || m.status === "review") finish({ ok: true });
        else finish({ ok: false, error: m.status === "declined" ? "Your card was declined. Please check the details or try another card." : "The payment could not be completed. Please try again." });
      }
      if (m.type === "maef-error") {
        if (m.reason === "charge-timeout") finish({ ok: true }); // the return page confirms the real outcome
        else finish({ ok: false, error: ERRORS[String(m.reason)] || "The payment could not be completed. Please try again." });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [cfg, finish, setStage]);

  useImperativeHandle(ref, () => ({
    charge: (s) => new Promise<ChargeResult>((resolve) => {
      const w = frame.current?.contentWindow;
      if (!cfg || !ready || !w) { resolve({ ok: false, error: NOT_READY }); return; }
      if (pending.current) { resolve({ ok: false, error: "A payment is already in progress." }); return; }
      const b = s.billing;
      const timer = setTimeout(() => { try { w.postMessage({ type: "maef-abort" }, cfg.pay_origin); } catch { /* ignore */ } finish({ ok: true }); }, CHARGE_TIMEOUT_MS);
      pending.current = { resolve, timer };
      const billing = { name: b.name, email: b.email, address1: b.address1, address2: b.address2, city: b.city, state: b.state, postcode: b.postcode, country: b.country };
      w.postMessage({ type: "maef-init", amount: s.amount, sessionToken: s.session_token, billing, hideButton: true }, cfg.pay_origin);
      w.postMessage({ type: "maef-charge" }, cfg.pay_origin);
    }),
  }), [cfg, ready, finish]);

  return (
    <div className="sc-cardbox">
      {error ? <p className="sc-error" style={{ margin: 0 }}>{error}</p> : !ready && <p className="sc-muted sc-cardbox-wait">Loading secure card form…</p>}
      {cfg && !error && (
        <iframe ref={frame} src={cfg.frame_url} title="Card details" allow="payment *" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          style={{ display: ready ? "block" : "none", width: "100%", height, border: 0 }} />
      )}
      {stage === "verify" && <p className="sc-muted sc-cardbox-note">Confirm the payment with your bank in the box above.</p>}
    </div>
  );
});
