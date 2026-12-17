"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchUseNotice } from "@/components/research-use-notice";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { saveDiscount } from "@/lib/discount-code";

type Profile = { code: string; path: string; email?: string };

async function postReferral(body: Record<string, unknown>) {
  const token = typeof window !== "undefined" ? localStorage.getItem("orp_customer_token") : null;
  const response = await fetch("/api/referral", {
    method: "POST",
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) throw new Error(data.error || "Please try again.");
  return data as Profile & { terms?: string; expires_at?: string };
}

export function ReferPage() {
  const search = useSearchParams();
  const ref = (search.get("ref") || "").toUpperCase();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState("");
  const [profilePending, setProfilePending] = useState(false);
  const [copied, setCopied] = useState<"link" | "code" | "">("");
  const [claimError, setClaimError] = useState("");
  const [claimPending, setClaimPending] = useState(false);
  const [friendCode, setFriendCode] = useState("");
  const [friendTerms, setFriendTerms] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("orp_customer_token");
    if (!token) return;
    let cancelled = false;
    postReferral({ action: "profile", website: "" })
      .then((data) => { if (!cancelled && data.code && data.path) setProfile({ code: data.code, path: data.path, email: data.email }); })
      .catch(() => { /* the email form stays available */ });
    return () => { cancelled = true; };
  }, []);

  async function createLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setProfileError("");
    setProfilePending(true);
    try {
      const data = await postReferral({ action: "profile", email: form.get("email"), phone: form.get("phone"), website: form.get("website") || "" });
      if (!data.code || !data.path) throw new Error("Could not create your link.");
      setProfile({ code: data.code, path: data.path, email: data.email });
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setProfilePending(false);
    }
  }

  async function claim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setClaimError("");
    setClaimPending(true);
    try {
      const data = await postReferral({
        action: "claim",
        referrer_code: form.get("referrer_code") || ref,
        email: form.get("email"),
        phone: form.get("phone"),
        website: form.get("website") || "",
      });
      if (!data.code) throw new Error("Could not create your code.");
      setFriendCode(data.code);
      setFriendTerms(data.terms || "");
      saveDiscount(data.code);
    } catch (error) {
      setClaimError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setClaimPending(false);
    }
  }

  const link = profile && typeof window !== "undefined" ? `${window.location.origin}${profile.path}` : "";

  async function copy(value: string, which: "link" | "code") {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      window.setTimeout(() => setCopied(""), 2000);
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className="min-h-screen bg-bone text-navy-deep">
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Refer & Earn" }]} />
      <main id="main-content">
        <section className="bg-navy-deep text-bone py-14">
          <div className="container-x max-w-3xl">
            <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">OXFORD RESEARCH PEPTIDES</div>
            <h1 className="font-display text-5xl font-medium">Refer & Earn</h1>
            <p className="text-bone/75 mt-4 max-w-2xl">Share your personal link. A new customer gets £5 off a first order of £30 or more. You receive your own £5 code 14 days after their paid order, if it has not been cancelled or refunded.</p>
          </div>
        </section>
        <section className="py-14">
          <div className="container-x grid gap-10 lg:grid-cols-2">
            <div className="border border-navy-deep/15 bg-white p-6">
              <h2 className="font-display text-3xl mb-3">Your link</h2>
              <p className="text-sm text-navy-deep/75 mb-5">Enter your email, or use the account you are signed in with. Your code does not change if you ask again.</p>
              {profile ? (
                <div className="space-y-3">
                  <p className="text-sm">Your code</p>
                  <p className="font-mono text-xl tracking-widest">{profile.code}</p>
                  <button type="button" className="px-4 py-2 bg-navy-deep text-bone text-xs font-bold tracking-widest" onClick={() => copy(profile.code, "code")}>{copied === "code" ? "COPIED" : "COPY CODE"}</button>
                  {link && (
                    <>
                      <p className="text-sm break-all">{link}</p>
                      <button type="button" className="px-4 py-2 bg-gold text-navy-deep text-xs font-bold tracking-widest" onClick={() => copy(link, "link")}>{copied === "link" ? "COPIED" : "COPY LINK"}</button>
                    </>
                  )}
                </div>
              ) : (
                <form onSubmit={createLink} className="space-y-3">
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                  <label className="block text-sm">Email
                    <input name="email" type="email" required autoComplete="email" className="mt-1 w-full h-11 border border-navy-deep/25 px-3" />
                  </label>
                  <label className="block text-sm">Phone (optional)
                    <input name="phone" type="tel" autoComplete="tel" className="mt-1 w-full h-11 border border-navy-deep/25 px-3" />
                  </label>
                  {profileError && <p role="alert" className="text-sm text-red-700">{profileError}</p>}
                  <button type="submit" disabled={profilePending} className="h-11 px-5 bg-navy-deep text-bone text-xs font-bold tracking-widest disabled:opacity-60">{profilePending ? "CREATING..." : "GET MY LINK"}</button>
                </form>
              )}
            </div>
            <div className="border border-navy-deep/15 bg-white p-6">
              <h2 className="font-display text-3xl mb-3">Have a referral code?</h2>
              <p className="text-sm text-navy-deep/75 mb-5">New customers can claim £5 off a first order of £30 or more. The code is single use, lasts 30 days, and cannot be combined with another discount code.</p>
              {friendCode ? (
                <div>
                  <p className="font-mono text-xl tracking-widest mb-3">{friendCode}</p>
                  <p className="text-sm text-navy-deep/75">{friendTerms} The code is saved for checkout.</p>
                </div>
              ) : (
                <form onSubmit={claim} className="space-y-3">
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                  <label className="block text-sm">Referral code
                    <input name="referrer_code" required defaultValue={ref} className="mt-1 w-full h-11 border border-navy-deep/25 px-3 uppercase" />
                  </label>
                  <label className="block text-sm">Email
                    <input name="email" type="email" required autoComplete="email" className="mt-1 w-full h-11 border border-navy-deep/25 px-3" />
                  </label>
                  <label className="block text-sm">Phone (optional)
                    <input name="phone" type="tel" autoComplete="tel" className="mt-1 w-full h-11 border border-navy-deep/25 px-3" />
                  </label>
                  {claimError && <p role="alert" className="text-sm text-red-700">{claimError}</p>}
                  <button type="submit" disabled={claimPending} className="h-11 px-5 bg-navy-deep text-bone text-xs font-bold tracking-widest disabled:opacity-60">{claimPending ? "CLAIMING..." : "CLAIM £5"}</button>
                </form>
              )}
            </div>
          </div>
          <div className="container-x max-w-3xl mt-12 text-sm text-navy-deep/75 space-y-3">
            <h2 className="font-display text-3xl text-navy-deep">Terms</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>The friend code is for a new customer only, on a first order of £30 or more before delivery.</li>
              <li>Your reward is a separate £5 code, sent 14 days after that order is paid, and only if it has not been cancelled or refunded.</li>
              <li>Each code is single use, lasts 30 days, and cannot be combined with another discount code.</li>
              <li>You can receive up to 10 rewards in a calendar month.</li>
              <li>You cannot refer yourself, including with the same email, phone number, or delivery address.</li>
            </ul>
            <p>For laboratory research use only. Not for human consumption.</p>
          </div>
        </section>
      </main>
      <ResearchUseNotice />
      <SiteFooter />
    </div>
  );
}
