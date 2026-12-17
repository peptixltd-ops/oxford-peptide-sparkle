"use client";

import { useState } from "react";
import { ReferralShareActions } from "@/components/referral-share";

export function ReferralInvite({ email }: { email: string | null }) {
  const [link, setLink] = useState("");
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
      setLink(`${window.location.origin}${data.path}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your link.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="sc-section" style={{ background: "#13214c", color: "#fff", borderRadius: 16, padding: 22 }}>
      <p style={{ margin: "0 0 6px", letterSpacing: "0.18em", fontSize: 11, color: "#c68a3a", fontWeight: 700 }}>OXFORD RESEARCH PEPTIDES</p>
      <h2 style={{ margin: "0 0 8px", fontSize: 28, color: "#fff" }}>Give £10, Get £10</h2>
      <p style={{ margin: "0 0 16px", color: "#d7deef", fontSize: 14, lineHeight: 1.5 }}>Share your link. A new customer gets £10 off a first order of £50 or more. You get £10 off 14 days after their paid order. Research use only.</p>
      {link ? (
        <>
          <p style={{ wordBreak: "break-all", fontSize: 13, margin: "0 0 12px" }}>{link}</p>
          <ReferralShareActions link={link} tone="dark" />
        </>
      ) : email ? (
        <button type="button" className="sc-pay-now" style={{ background: "#c68a3a", color: "#13214c" }} onClick={create} disabled={pending}>{pending ? "Creating your link" : "Get my link"}</button>
      ) : (
        <a className="sc-link" href="/refer" style={{ color: "#fff" }}>Get your referral link</a>
      )}
      {error && <p role="alert" className="sc-error">{error}</p>}
    </section>
  );
}
