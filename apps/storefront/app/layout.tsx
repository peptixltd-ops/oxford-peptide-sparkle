import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SEARCH_ATLAS_SRC, SEARCH_ATLAS_UUID } from "@/lib/gtm";
import { consentBootstrapScript } from "@/lib/consent";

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
        <script id="sa-dynamic-optimization" type="text/javascript" src={SEARCH_ATLAS_SRC} data-uuid={SEARCH_ATLAS_UUID} {...{ nowprocket: "", "nitro-exclude": "" }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,500&family=Inter:wght@300;400;500;600;700&display=swap" />
      </head>
      <body>
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
