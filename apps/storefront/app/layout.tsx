import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SEARCH_ATLAS_SRC, SEARCH_ATLAS_UUID } from "@/lib/gtm";
import { consentBootstrapScript } from "@/lib/consent";
import { ClarityLoader } from "@/components/clarity-loader";
import { StorefrontTracker } from "@/components/storefront-tracker";

// (Page-speed 4 Dec 2026: ON. Pixel currently returns no title/meta rewrites; set false to restore blocking load.) Set to true to load the agency "dynamic optimisation" pixel without blocking first paint. Needs the owner's OK (it may rewrite titles/meta).
const DEFER_AGENCY_SCRIPT = true as boolean;

const FONT_FACE_CSS = "/* Self-hosted copies of the Google Fonts files the site already used (SIL OFL). Variable fonts: one file per style covers all weights. */@font-face { font-family: 'Inter'; font-style: normal; font-weight: 300 700; font-display: swap; src: url(/fonts/Inter-latin-ext.woff2?v=1) format('woff2'); unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;}@font-face { font-family: 'Inter'; font-style: normal; font-weight: 300 700; font-display: swap; src: url(/fonts/Inter-latin.woff2?v=1) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;}@font-face { font-family: 'Cormorant Garamond'; font-style: normal; font-weight: 400 700; font-display: swap; src: url(/fonts/CormorantGaramond-latin-ext.woff2?v=1) format('woff2'); unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;}@font-face { font-family: 'Cormorant Garamond'; font-style: normal; font-weight: 400 700; font-display: swap; src: url(/fonts/CormorantGaramond-latin.woff2?v=1) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;}@font-face { font-family: 'Cormorant Garamond'; font-style: italic; font-weight: 500; font-display: swap; src: url(/fonts/CormorantGaramond-italic-latin-ext.woff2?v=1) format('woff2'); unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;}@font-face { font-family: 'Cormorant Garamond'; font-style: italic; font-weight: 500; font-display: swap; src: url(/fonts/CormorantGaramond-italic-latin.woff2?v=1) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;}";

const staging = process.env.NEXT_PUBLIC_STAGING === "true";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://oxfordresearchpeptides.com"),
  // Title/description/canonical/OG come from each ported route's head() (rendered by shims/router.tsx), so none are set here.
  // Non-view pages (account, checkout) get their own metadata from their segment layouts.
  ...(staging ? { robots: { index: false, follow: false } } : {}),
  icons: { icon: "/favicon.png?v=3", apple: "/favicon.png?v=3" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Consent Mode v2 defaults denied; GTM/GA4/TikTok load only after Accept. */}
        <script dangerouslySetInnerHTML={{ __html: consentBootstrapScript() }} />
        {/* Search Atlas / OTTO dynamic optimization pixel */}
        {/* DEFER_AGENCY_SCRIPT (top of file) loads the agency pixel with `defer`. Off by default: owner decision pending. */}
        <script id="sa-dynamic-optimization" type="text/javascript" src={SEARCH_ATLAS_SRC} data-uuid={SEARCH_ATLAS_UUID} {...(DEFER_AGENCY_SCRIPT ? { defer: true } : {})} {...{ nowprocket: "", "nitro-exclude": "" }} />
        {/* Fonts are self-hosted (same Google Fonts files): no render-blocking third-party stylesheet, cached for a year. */}
        <link rel="preload" href="/fonts/Inter-latin.woff2?v=1" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/CormorantGaramond-latin.woff2?v=1" as="font" type="font/woff2" crossOrigin="anonymous" />
        <style dangerouslySetInnerHTML={{ __html: FONT_FACE_CSS }} />
      </head>
      <body>
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
          <StorefrontTracker />
          <ClarityLoader />
        </Suspense>
      </body>
    </html>
  );
}
