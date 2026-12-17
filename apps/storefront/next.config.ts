import type { NextConfig } from "next";
import { THIN_NOINDEX_PATHS } from "./lib/thin-pages"; // thin-pages-20261205

const nextConfig: NextConfig = {
  devIndicators: false,
  // Builds go to a scratch dir (NEXT_DIST_DIR) and are swapped in, so a running server never serves a half-built .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  transpilePackages: ["@orp/ui", "@orp/config"],
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    return [
      // thin-pages-20261205 begin: pure-duplicate explorer listings -> stronger equivalent
      { source: "/explore/compounds", destination: "/compounds", statusCode: 301 },
      { source: "/explore/mechanisms", destination: "/research-hub", statusCode: 301 },
      // thin-pages-20261205 end
      { source: "/products/semaglutide", destination: "/shop", permanent: true },
      { source: "/research-hub/guides/what-is-semaglutide", destination: "/compounds/semaglutide", permanent: true },
      { source: "/research-hub/guides/semaglutide-mechanism-of-action", destination: "/compounds/semaglutide", permanent: true },
      { source: "/research-hub/guides/semaglutide-faq", destination: "/compounds/semaglutide", permanent: true },
      { source: "/research-hub/guides/semaglutide-pharmacokinetics", destination: "/compounds/semaglutide", permanent: true },
      { source: "/research-hub/guides/semaglutide-research-applications", destination: "/compounds/semaglutide", permanent: true },
      { source: "/research-hub/comparisons/semaglutide-vs-retatrutide", destination: "/compounds/semaglutide", permanent: true },
      { source: "/research-hub/comparisons/semaglutide-vs-tirzepatide", destination: "/compounds/semaglutide", permanent: true },
      { source: "/research-hub/comparisons/semaglutide-vs-liraglutide", destination: "/compounds/semaglutide", permanent: true },
      { source: "/products/orp-semaglutide", destination: "/shop", permanent: true },
      { source: "/products/semaglutide-2", destination: "/shop", permanent: true },
      { source: "/products/retatrutide-2", destination: "/products/retatrutide", permanent: true },
      { source: "/products/tirzepatide", destination: "/products/tirz", statusCode: 301 },
      { source: "/products/tirzepatide-2", destination: "/products/tirz", statusCode: 301 },
      { source: "/products/tirzepatide.webp", destination: "/products/tirz.webp", statusCode: 301 },
      { source: "/products/tirzepatide-800.webp", destination: "/products/tirz-800.webp", statusCode: 301 },
      { source: "/products/tirzepatide-400.webp", destination: "/products/tirz-400.webp", statusCode: 301 },
      { source: "/products/bpc-158", destination: "/products/bpc-157", permanent: true },
      { source: "/products/bacteriostatic-water-2", destination: "/products/bacteriostatic-water", permanent: true },
      { source: "/products/tesamorelin-2", destination: "/products/tesamorelin", permanent: true },
      { source: "/products/tb-502", destination: "/products/tb-500", permanent: true },
      { source: "/products/ss-32", destination: "/products/ss-31", permanent: true },
      { source: "/products/semax-2", destination: "/products/semax", permanent: true },
      { source: "/products/pt-142", destination: "/products/pt-141", permanent: true },
      { source: "/products/nad-2", destination: "/products/nad", permanent: true },
      { source: "/products/mots-c-2", destination: "/products/mots-c", permanent: true },
      { source: "/products/klow-1", destination: "/products/klow", permanent: true },
      { source: "/products/ipamorelin-2", destination: "/products/ipamorelin", permanent: true },
      { source: "/products/igf-lr3-1", destination: "/products/igf-lr3", permanent: true },
      { source: "/products/selank-2", destination: "/products/selank", permanent: true },
      { source: "/products/bpc-157-tb-500-mix-2", destination: "/products/bpc-tb500", permanent: true },
      { source: "/products/ghk-cu-2", destination: "/products/ghk-cu", permanent: true },
      { source: "/products/cagrilintide-2", destination: "/products/cagrilintide", permanent: true },
      { source: "/products/cjc-1295-no-dac-orp", destination: "/products/cjc-1295-no-dac", permanent: true },
    ];
  },
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    if (process.env.NEXT_PUBLIC_STAGING === "true") {
      headers.push({ key: "X-Robots-Tag", value: "noindex, nofollow" });
    }
    // Long-lived caching for static files that only change when their file name/version changes.
    const cache = (value: string) => [{ key: "Cache-Control", value }];
    return [
      { source: "/:path*", headers },
      { source: "/fonts/:file*", headers: cache("public, max-age=31536000, immutable") },
      { source: "/products/:file*", headers: cache("public, max-age=2592000, stale-while-revalidate=604800") },
      { source: "/brand/:file*", headers: cache("public, max-age=2592000, stale-while-revalidate=604800") },
      { source: "/assets/:file*", headers: cache("public, max-age=2592000, stale-while-revalidate=604800") },
      { source: "/favicon.png", headers: cache("public, max-age=2592000, stale-while-revalidate=604800") },
      // thin-pages-20261205 begin: thin pages stay live but are not indexed (list in lib/thin-pages.ts)
      ...THIN_NOINDEX_PATHS.map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] })),
      // thin-pages-20261205 end
      // Concept draft homepage: public but not indexed (this path only).
      { source: "/concept", headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] },
      // Comparisons hub: public but not indexed until real comparison articles exist.
      { source: "/research-hub/comparisons", headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] },
      { source: "/research-hub/comparisons/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] },
    ];
  },
};

export default nextConfig;
