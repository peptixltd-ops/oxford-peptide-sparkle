"use client";
import { saveDiscount } from "@/lib/discount-code";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "@/shims/router";
import { useCart } from "@/lib/cart";
import { useOverlayOpen } from "@/lib/overlays";
import { AGE_CONFIRMATION_KEY } from "@/lib/age-confirmation";
import { NEWSLETTER_PROMPT_KEY as KEY, NEWSLETTER_DELAY_MS, newsletterEligible, newsletterCooldownExpired } from "@/lib/newsletter-popup";

type Status = "form" | "loading" | "success" | "error";

function shouldShow(): boolean {
  try {
    return newsletterCooldownExpired(localStorage.getItem(KEY), Date.now());
  } catch {
    return true;
  }
}

function trackGA(event: string, params: Record<string, unknown> = {}) {
  try {
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    w.gtag?.("event", event, params);
  } catch {
    /* ignore */
  }
}

const COUNTRY_CODES: Array<{ code: string; dial: string; label: string; flag: string }> = [
  { code: "GB", dial: "+44", label: "United Kingdom", flag: "🇬🇧" },
  { code: "IE", dial: "+353", label: "Ireland", flag: "🇮🇪" },
  { code: "US", dial: "+1", label: "United States", flag: "🇺🇸" },
  { code: "CA", dial: "+1", label: "Canada", flag: "🇨🇦" },
  { code: "AU", dial: "+61", label: "Australia", flag: "🇦🇺" },
  { code: "NZ", dial: "+64", label: "New Zealand", flag: "🇳🇿" },
  { code: "DE", dial: "+49", label: "Germany", flag: "🇩🇪" },
  { code: "FR", dial: "+33", label: "France", flag: "🇫🇷" },
  { code: "ES", dial: "+34", label: "Spain", flag: "🇪🇸" },
  { code: "IT", dial: "+39", label: "Italy", flag: "🇮🇹" },
  { code: "NL", dial: "+31", label: "Netherlands", flag: "🇳🇱" },
  { code: "BE", dial: "+32", label: "Belgium", flag: "🇧🇪" },
  { code: "CH", dial: "+41", label: "Switzerland", flag: "🇨🇭" },
  { code: "AT", dial: "+43", label: "Austria", flag: "🇦🇹" },
  { code: "SE", dial: "+46", label: "Sweden", flag: "🇸🇪" },
  { code: "NO", dial: "+47", label: "Norway", flag: "🇳🇴" },
  { code: "DK", dial: "+45", label: "Denmark", flag: "🇩🇰" },
  { code: "FI", dial: "+358", label: "Finland", flag: "🇫🇮" },
  { code: "PL", dial: "+48", label: "Poland", flag: "🇵🇱" },
  { code: "PT", dial: "+351", label: "Portugal", flag: "🇵🇹" },
  { code: "AE", dial: "+971", label: "UAE", flag: "🇦🇪" },
  { code: "SA", dial: "+966", label: "Saudi Arabia", flag: "🇸🇦" },
  { code: "SG", dial: "+65", label: "Singapore", flag: "🇸🇬" },
  { code: "HK", dial: "+852", label: "Hong Kong", flag: "🇭🇰" },
  { code: "JP", dial: "+81", label: "Japan", flag: "🇯🇵" },
  { code: "IN", dial: "+91", label: "India", flag: "🇮🇳" },
  { code: "ZA", dial: "+27", label: "South Africa", flag: "🇿🇦" },
];

export function NewsletterPopup() {
  const { pathname } = useLocation();
  const { items, drawerOpen } = useCart();
  // This component is mounted by AgeVerification only after confirmation,
  // including when sessionStorage is unavailable.
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const shownThisVisit = useRef(false);
  const cookieBannerOpen = useOverlayOpen("cookieBanner");
  // Never stack on top of the cookie banner: wait until it has been answered.
  const eligible = newsletterEligible(pathname, items.length, drawerOpen, ageConfirmed) && !cookieBannerOpen;
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("form");
  const [email, setEmail] = useState("");
  const [dialCode, setDialCode] = useState("+44");
  const [phone, setPhone] = useState("");
  
  const [website, setWebsite] = useState(""); // honeypot
  const [emailConsent, setEmailConsent] = useState(true);
  const [smsConsent, setSmsConsent] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [code, setCode] = useState("");
  const [terms, setTerms] = useState("");
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      setAgeConfirmed(sessionStorage.getItem(AGE_CONFIRMATION_KEY) === "true");
    } catch {
      setAgeConfirmed(true);
    }
  }, []);

  useEffect(() => {
    if (!eligible) {
      setOpen(false);
      return;
    }
    if (shownThisVisit.current || !shouldShow()) return;
    const show = () => {
      if (shownThisVisit.current || !shouldShow()) return;
      shownThisVisit.current = true;
      // Remember the impression too, so navigation/reloads cannot repeat it.
      try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
      setOpen(true);
      trackGA("newsletter_popup_view");
    };
    const t = window.setTimeout(show, NEWSLETTER_DELAY_MS);
    const onExit = (event: MouseEvent) => {
      if (event.clientY <= 0 && event.relatedTarget === null && window.matchMedia("(hover: hover) and (pointer: fine)").matches) show();
    };
    document.addEventListener("mouseout", onExit);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("mouseout", onExit);
    };
  }, [eligible, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function dismiss() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ }
    trackGA("newsletter_popup_dismiss");
    setOpen(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          phone: phone.trim() ? `${dialCode}${phone.trim().replace(/^0+/, "")}` : undefined,
          email_consent: emailConsent,
          sms_consent: smsConsent,
          source: "popup",
          website,
        }),
      });
      const data = (await res.json()) as { success: boolean; code?: string; terms?: string; error?: string };
      if (!res.ok || !data.success) {
        setStatus("error");
        setErrorMsg(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setCode(data.code ?? "");
      setTerms(data.terms ?? "");
      if (data.code) saveDiscount(data.code);
      setStatus("success");
      try { localStorage.setItem(KEY, "subscribed"); } catch { /* ignore */ }
      trackGA("newsletter_signup", { has_phone: !!phone });
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  }

  // Unmount the entire overlay immediately on navigation or cart changes.
  // Hidden overlays have no DOM nodes and cannot intercept pointer events.
  if (!open || !eligible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orp-newsletter-title"
    >
      <div
        className="absolute inset-0 bg-navy-deep/70 backdrop-blur-sm"
        onClick={dismiss}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        className="relative w-full max-w-md rounded-lg bg-bone shadow-2xl border border-gold/30 p-8"
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute right-3 top-3 h-9 w-9 flex items-center justify-center text-navy-deep/70 hover:text-navy-deep text-2xl leading-none"
        >
          ×
        </button>

        {status !== "success" && (
          <>
            <p className="text-[11px] font-bold tracking-[0.25em] text-gold uppercase mb-3">
              Oxford Research Peptides
            </p>
            <h2
              id="orp-newsletter-title"
              className="font-display text-3xl leading-tight text-navy-deep mb-3"
            >
              Get £5 off your first order
            </h2>
            <p className="text-sm text-navy-deep/75 mb-6">
              Join the Oxford Research Peptides list. New subscribers receive £5 off a first order of £30 or more.
              The code is single use, lasts 30 days, and cannot be combined with another discount code.
            </p>


            <form onSubmit={submit} className="space-y-3" noValidate>
              {/* Honeypot */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div>
                <label htmlFor="orp-nl-email" className="sr-only">Email</label>
                <input
                  id="orp-nl-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full h-11 px-3 border border-navy-deep/25 bg-white text-navy-deep placeholder:text-navy-deep/40 focus:outline-none focus:border-gold"
                />
              </div>

              <div>
                <label htmlFor="orp-nl-phone" className="sr-only">Phone</label>
                <div className="flex gap-2">
                  <select
                    aria-label="Country code"
                    value={dialCode}
                    onChange={(e) => setDialCode(e.target.value)}
                    className="h-11 px-2 border border-navy-deep/25 bg-white text-navy-deep focus:outline-none focus:border-gold text-sm max-w-[7.5rem]"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.dial}>
                        {c.flag} {c.dial} {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    id="orp-nl-phone"
                    type="tel"
                    autoComplete="tel-national"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone (optional)"
                    className="flex-1 min-w-0 h-11 px-3 border border-navy-deep/25 bg-white text-navy-deep placeholder:text-navy-deep/40 focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2 text-xs text-navy-deep/80 leading-relaxed">
                <input type="checkbox" className="mt-0.5" checked={emailConsent} onChange={(e) => setEmailConsent(e.target.checked)} />
                <span>Email me catalogue updates and restock alerts. Untick if you do not want these emails.</span>
              </label>
              <label className="flex items-start gap-2 text-xs text-navy-deep/80 leading-relaxed">
                <input type="checkbox" className="mt-0.5" checked={smsConsent} onChange={(e) => setSmsConsent(e.target.checked)} />
                <span>Text me catalogue updates and restock alerts. Untick if you do not want these texts. Add a phone number for texts.</span>
              </label>

              {errorMsg && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full h-11 bg-navy-deep text-bone font-bold tracking-widest text-sm hover:bg-navy disabled:opacity-60"
              >
                {status === "loading" ? "SENDING…" : "GET £5 OFF"}
              </button>

              <p className="text-[11px] text-navy-deep/55 leading-relaxed pt-1">
                For laboratory research use only. Not for human consumption. We email the code you asked for.
                Marketing email and text messages are sent unless you untick the box. See our{" "}
                <a href="/privacy-policy" className="underline">privacy policy</a>.
              </p>
            </form>
          </>
        )}

        {status === "success" && (
          <div className="text-center py-4">
            <p className="text-[11px] font-bold tracking-[0.25em] text-gold uppercase mb-3">
              You're on the list
            </p>
            <h2 className="font-display text-3xl text-navy-deep mb-2">{terms ? "Your £5 code is ready" : "Your code is ready"}</h2>
            <p className="text-sm text-navy-deep/75 mb-5">
              {terms ? `${terms} The code is saved for checkout.` : "Your code has been saved and will be used at checkout."}
            </p>
            {code ? (
              <div className="border border-dashed border-gold bg-white px-4 py-4 mb-4">
                <div className="font-mono text-xl tracking-widest text-navy-deep">{code}</div>
              </div>
            ) : null}
            {code ? (
            <button
              type="button"
              onClick={copyCode}
              className="w-full h-11 bg-gold text-navy-deep font-bold tracking-widest text-sm hover:opacity-90"
            >
              {copied ? "COPIED" : "COPY CODE"}
            </button>
            ) : null}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-3 text-xs text-navy-deep/60 underline"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
