"use client";

import { useEffect } from "react";

// Microsoft Clarity (project zu20ddoqzd) - heatmaps and session recordings.
// UK PECR/GDPR: Clarity sets non-essential analytics cookies (_clck, _clsk), so the tag is
// injected ONLY when the visitor has chosen "Accept all" in the existing cookie banner
// (localStorage orp_cookie_consent_v1 === "accepted"), the same rule GA4/GTM/TikTok follow
// in lib/consent.ts. Before a choice, or after "Reject", nothing is requested from clarity.ms.
// If "Accept all" is clicked later in the same visit, the tag loads straight away.

export const CLARITY_PROJECT_ID = "zu20ddoqzd";
const CONSENT_KEY = "orp_cookie_consent_v1";
const SCRIPT_ID = "orp-clarity-tag";

declare global {
  interface Window {
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
    __orpClarityHooked?: boolean;
  }
}

function allowedHost(): boolean {
  const h = window.location.hostname;
  // Live site, plus loopback so the private staging preview can be tested.
  return /(^|\.)oxfordresearchpeptides\.com$/.test(h) || h === "127.0.0.1" || h === "localhost";
}

function storedConsent(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

function loadClarity(): void {
  if (storedConsent() !== "accepted") return;
  if (!allowedHost()) return;
  if (document.getElementById(SCRIPT_ID)) return;
  const w = window;
  w.clarity =
    w.clarity ||
    function (...args: unknown[]) {
      (w.clarity!.q = w.clarity!.q || []).push(args);
    };
  const t = document.createElement("script");
  t.id = SCRIPT_ID;
  t.async = true;
  t.src = "https://www.clarity.ms/tag/" + CLARITY_PROJECT_ID;
  const y = document.getElementsByTagName("script")[0];
  if (y && y.parentNode) y.parentNode.insertBefore(t, y);
  else (document.head || document.documentElement).appendChild(t);
}

function syncClarity(): void {
  const c = storedConsent();
  if (c === "accepted") {
    loadClarity();
    // If Clarity was loaded earlier in this visit, tell it consent is granted again.
    try {
      if (document.getElementById(SCRIPT_ID)) window.clarity?.("consent", true);
    } catch {
      /* ignore */
    }
  } else if (document.getElementById(SCRIPT_ID)) {
    // Visitor withdrew consent after Clarity had loaded: stop Clarity cookies for this visit.
    try {
      window.clarity?.("consent", false);
    } catch {
      /* ignore */
    }
  }
}

export function ClarityLoader() {
  useEffect(() => {
    syncClarity();
    if (window.__orpClarityHooked) return;
    window.__orpClarityHooked = true;
    // lib/consent.ts calls these from the banner (setCookieConsent) and on page load.
    const load = window.__orpLoadMarketing;
    const deny = window.__orpDenyMarketing;
    window.__orpLoadMarketing = function () {
      load?.();
      syncClarity();
    };
    window.__orpDenyMarketing = function () {
      deny?.();
      syncClarity();
    };
    // Choice changed in another tab.
    window.addEventListener("storage", (e) => {
      if (e.key === CONSENT_KEY) syncClarity();
    });
  }, []);
  return null;
}
