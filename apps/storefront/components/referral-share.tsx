"use client";

import { useState } from "react";
import { referralShareLinks } from "@/lib/referral-share";

export function ReferralShareActions({ link, tone = "light" }: { link: string; tone?: "light" | "dark" }) {
  const [copied, setCopied] = useState(false);
  const shares = referralShareLinks(link);
  const light = tone === "light";
  const button = light
    ? "inline-flex h-11 items-center justify-center rounded-full border border-navy-deep/15 bg-white px-4 text-xs font-bold tracking-wide text-navy-deep hover:border-navy-deep"
    : "inline-flex h-11 items-center justify-center rounded-full border border-white/25 bg-white/10 px-4 text-xs font-bold tracking-wide text-white hover:bg-white/20";

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={copy} className={`${button} ${light ? "!bg-navy-deep !text-bone" : "!bg-gold !text-navy-deep !border-transparent"}`}>
        {copied ? "Copied" : "Copy link"}
      </button>
      <a className={button} href={shares.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
      <a className={button} href={shares.sms}>Text</a>
      <a className={button} href={shares.email}>Email</a>
    </div>
  );
}
