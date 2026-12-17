"use client";

import { useState } from "react";

export function ReferralInvite({ email }: { email: string | null }) {
  const [link, setLink] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function create() {
    setPending(true);
    setError("");
    try {
      const token = localStorage.getItem("orp_customer_token");
      const response = await fetch("/api/referral", {
        method: "POST",
        headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ action: "profile", email: email || undefined, website: "" }),
      });
      const data = await response.json();
      if (!response.ok || !data.code || !data.path) throw new Error(data.error || "Could not create your link.");
      setCode(data.code);
      setLink(`${window.location.origin}${data.path}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your link.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="sc-section sc-box">
      <h2>Refer and earn £5</h2>
      <p>Share Oxford Research Peptides. A new customer gets £5 off a first order of £30 or more. You receive a £5 code 14 days after their paid order, if it is not cancelled or refunded.</p>
      {link ? (
        <>
          <p>Your code <strong>{code}</strong></p>
          <p className="sc-muted" style={{ wordBreak: "break-all" }}>{link}</p>
        </>
      ) : email ? (
        <button type="button" className="sc-pay-now" onClick={create} disabled={pending}>{pending ? "Creating your link" : "Get my referral link"}</button>
      ) : (
        <a className="sc-link" href="/refer">Get your referral link</a>
      )}
      {error && <p role="alert" className="sc-error">{error}</p>}
      <p><a className="sc-link" href="/refer">Refer and earn details</a></p>
    </div>
  );
}
