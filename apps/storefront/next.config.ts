import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Builds go to a scratch dir (NEXT_DIST_DIR) and are swapped in, so a running server never serves a half-built .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  transpilePackages: ["@orp/ui", "@orp/config"],
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    return [
      { source: "/products/semaglutide", destination: "/shop", permanent: true },
      { source: "/products/orp-semaglutide", destination: "/shop", permanent: true },
      { source: "/products/semaglutide-2", destination: "/shop", permanent: true },
      { source: "/products/retatrutide-2", destination: "/products/retatrutide", permanent: true },
      { source: "/products/tirzepatide-2", destination: "/products/tirzepatide", permanent: true },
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
    return [{ source: "/:path*", headers }];
  },
};

export default nextConfig;
