"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Gift, Link2, Wallet } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ReferralShareActions } from "@/components/referral-share";
import { saveDiscount } from "@/lib/discount-code";

type Profile = { code: string; path: string; email?: string };

const steps = [
  { icon: Link2, n: "1", title: "Share your link", body: "Send your personal link by WhatsApp, text, or email." },
  { icon: Gift, n: "2", title: "Your friend gets £10 off", body: "£10 off their first order of £50 or more. Single use, 30 days." },
  { icon: Wallet, n: "3", title: "You get £10 off", body: "£10 off, sent 14 days after their paid order. Valid for 90 days." },
];

const faqs = [
  { q: "Who can use the friend offer?", a: "A new customer, on their first order of £50 or more before delivery. The code is single use and lasts 30 days." },
  { q: "When do I get my £10?", a: "14 days after your friend's order is paid, and only if it has not been cancelled or refunded. Your code lasts 90 days." },
  { q: "Can the codes be combined?", a: "No. Each code stands alone and cannot be combined with another discount code. You can receive up to 10 rewards in a calendar month." },
  { q: "Can I refer myself?", a: "No. We reject a referral that uses the same email, phone number, or delivery address." },
];

async function postReferral(body: Record<string, unknown>) {
  const token = typeof window !== "undefined" ? localStorage.getItem("orp_customer_token") : null;
  const response = await fetch("/api/referral", {
    method: "POST",
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) throw new Error(data.error || "Please try again.");
  return data as Profile & { terms?: string };
}

export function ReferPage() {
  const search = useSearchParams();
  const ref = (search.get("ref") || "").toUpperCase();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState("");
  const [profilePending, setProfilePending] = useState(false);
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
      .catch(() => undefined);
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

  return (
    <div className="min-h-screen bg-bone text-navy-deep">
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Give £10, Get £10" }]} />
      <main id="main-content">
        <section className="relative overflow-hidden bg-navy-deep text-bone">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#3d5a99]/50 blur-3xl" />
          <div className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-gold/20 blur-3xl" />
          <div className="container-x relative py-16 pb-24 md:py-20 md:pb-28">
            <p className="text-[11px] font-bold tracking-[0.32em] text-gold">OXFORD RESEARCH PEPTIDES</p>
            <h1 className="mt-4 max-w-3xl font-display text-5xl leading-none md:text-7xl">Give £10, Get £10</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-bone/80 md:text-lg">Share your link with another laboratory customer. They get £10 off a first order of £50 or more. You get £10 off 14 days after that order is paid.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <div className="min-w-36 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur">
                <div className="font-display text-4xl">£10</div>
                <div className="mt-1 text-xs tracking-wide text-bone/70">for your friend</div>
              </div>
              <div className="min-w-36 rounded-2xl border border-gold/40 bg-gold px-5 py-4 text-navy-deep">
                <div className="font-display text-4xl">£10</div>
                <div className="mt-1 text-xs tracking-wide">for you</div>
              </div>
            </div>
          </div>
        </section>

        <section className="container-x relative z-10 -mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.n} className="rounded-2xl border border-navy-deep/10 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-navy-deep text-bone">
                <step.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-gold">{step.n}</p>
              <h2 className="mt-1 font-display text-2xl">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-deep/70">{step.body}</p>
            </article>
          ))}
        </section>

        <section className="container-x grid gap-8 py-16 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl bg-navy-deep p-6 text-bone md:p-8">
            <h2 className="font-display text-4xl">Your referral link</h2>
            <p className="mt-2 text-sm text-bone/75">Enter your email, or we will use the account you are signed in with. Asking again returns the same link.</p>
            {profile && link ? (
              <div className="mt-6 space-y-4">
                <p className="break-all rounded-xl bg-white/10 px-4 py-3 font-mono text-sm">{link}</p>
                <ReferralShareActions link={link} tone="dark" />
                <p className="text-xs text-bone/60">Code {profile.code}. Research use only. Not for human consumption.</p>
              </div>
            ) : (
              <form onSubmit={createLink} className="mt-6 space-y-3">
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                <label className="block text-sm">Email
                  <input name="email" type="email" required autoComplete="email" className="mt-1 h-12 w-full rounded-xl border border-white/20 bg-white px-3 text-navy-deep" />
                </label>
                <label className="block text-sm">Phone (optional)
                  <input name="phone" type="tel" autoComplete="tel" className="mt-1 h-12 w-full rounded-xl border border-white/20 bg-white px-3 text-navy-deep" />
                </label>
                {profileError && <p role="alert" className="text-sm text-gold">{profileError}</p>}
                <button type="submit" disabled={profilePending} className="h-12 rounded-full bg-gold px-6 text-xs font-bold tracking-[0.16em] text-navy-deep disabled:opacity-60">{profilePending ? "CREATING..." : "GET MY LINK"}</button>
              </form>
            )}
          </div>

          <div className="rounded-3xl border border-navy-deep/10 bg-white p-6 md:p-8">
            <h2 className="font-display text-3xl">Have a code?</h2>
            <p className="mt-2 text-sm text-navy-deep/70">New customers can claim £10 off a first order of £50 or more.</p>
            {friendCode ? (
              <div className="mt-6">
                <p className="font-mono text-2xl tracking-widest">{friendCode}</p>
                <p className="mt-3 text-sm text-navy-deep/70">{friendTerms} The code is saved for checkout.</p>
              </div>
            ) : (
              <form onSubmit={claim} className="mt-6 space-y-3">
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                <label className="block text-sm">Referral code
                  <input name="referrer_code" required defaultValue={ref} className="mt-1 h-12 w-full rounded-xl border border-navy-deep/15 px-3 uppercase" />
                </label>
                <label className="block text-sm">Email
                  <input name="email" type="email" required autoComplete="email" className="mt-1 h-12 w-full rounded-xl border border-navy-deep/15 px-3" />
                </label>
                <label className="block text-sm">Phone (optional)
                  <input name="phone" type="tel" autoComplete="tel" className="mt-1 h-12 w-full rounded-xl border border-navy-deep/15 px-3" />
                </label>
                {claimError && <p role="alert" className="text-sm text-red-700">{claimError}</p>}
                <button type="submit" disabled={claimPending} className="h-12 rounded-full bg-navy-deep px-6 text-xs font-bold tracking-[0.16em] text-bone disabled:opacity-60">{claimPending ? "CLAIMING..." : "CLAIM £10"}</button>
              </form>
            )}
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="container-x max-w-3xl">
            <h2 className="font-display text-4xl">How it works</h2>
            <div className="mt-6 divide-y divide-navy-deep/10">
              {faqs.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="cursor-pointer list-none font-semibold">{item.q}</summary>
                  <p className="mt-2 text-sm leading-relaxed text-navy-deep/75">{item.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-8 text-sm text-navy-deep/70">For laboratory research use only. Not for human consumption.</p>
          </div>
        </section>
      </main>
      <footer className="border-t border-navy-deep/10 bg-navy-deep py-8 text-center text-xs text-bone/70">
        <p>Oxford Research Peptides</p>
        <p className="mt-2">Research use only. Not for human or animal consumption.</p>
        <p className="mt-2"><a className="underline" href="/privacy-policy">Privacy</a> · <a className="underline" href="/terms">Terms</a> · <a className="underline" href="mailto:info@oxfordresearchpeptides.com">info@oxfordresearchpeptides.com</a></p>
      </footer>
    </div>
  );
}
