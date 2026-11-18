import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Providers } from "@/components/providers";
import { GTM_ID, gtmHeadScript, gtmNoscriptSrc, GA4_ID, ga4InitScript, tiktokBaseScript, SEARCH_ATLAS_SRC, SEARCH_ATLAS_UUID } from "@/lib/gtm";

const staging = process.env.NEXT_PUBLIC_STAGING === "true";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://oxfordresearchpeptides.com"),
  title: { default: "Oxford Research Peptides", template: "%s | Oxford Research Peptides" },
  description: "Evidence-based reference material for research peptides. Independently tested, UK manufactured — strictly for in-vitro laboratory research.",
  robots: staging ? { index: false, follow: false } : { index: true, follow: true },
  icons: { icon: "/favicon.png?v=3", apple: "/favicon.png?v=3" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {GTM_ID && (
          <>
            {/* Google Tag Manager (server-side via Stape) */}
            <script dangerouslySetInnerHTML={{ __html: gtmHeadScript() }} />
            {/* End Google Tag Manager */}
          </>
        )}
        {/* Search Atlas / OTTO dynamic optimization pixel */}
        <script id="sa-dynamic-optimization" type="text/javascript" src={SEARCH_ATLAS_SRC} data-uuid={SEARCH_ATLAS_UUID} {...{ nowprocket: "", "nitro-exclude": "" }} />
        {/* GA4 (only path for GA4; GTM web container has no GA4 tag) */}
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} />
        <script dangerouslySetInnerHTML={{ __html: ga4InitScript() }} />
        {/* TikTok Pixel (consent held until cookie choice; production hostname only) */}
        <script dangerouslySetInnerHTML={{ __html: tiktokBaseScript() }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,500&family=Inter:wght@300;400;500;600;700&display=swap" />
      </head>
      <body>
        {GTM_ID && (
          <noscript>
            <iframe src={gtmNoscriptSrc()} height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
          </noscript>
        )}
        <Suspense fallback={null}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
