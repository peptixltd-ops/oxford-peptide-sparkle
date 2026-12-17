import type { MetadataRoute } from "next";
import research from "@orp/config/research-index.json";
import { products } from "@/lib/products";
import { shopCategoryPaths } from "@/lib/shop-categories";
import { isRetiredProductSlug } from "@/lib/retired-products";
import { isUnpublishedResearchPath } from "@/lib/retired-research";
import { isThinNoindexPath } from "@/lib/thin-pages"; // thin-pages-20261205

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.NEXT_PUBLIC_STAGING === "true") return [];
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://oxfordresearchpeptides.com";
  const staticPaths = [
    "",
    "/shop",
    "/research-peptides-uk",
    ...shopCategoryPaths,
    "/about",
    "/contact",
    "/faqs",
    "/refer",
    "/coas",
    "/research-hub",
    "/compounds",
    "/privacy-policy",
    "/terms",
    "/cookie-policy",
    "/disclaimer",
    "/shipping-policy",
    "/refund-policy",
    "/cancellation-policy",
    "/research-use-only",
    "/testing-and-quality-control",
    "/certificate-of-analysis",
    "/lab-testing",
    "/editorial-policy",
    "/editorial-standards",
    "/research-hub/faqs",
    "/research-hub/glossary",
    "/research-hub/guides",
    "/research-hub/tools/peptide-calculator",
    "/research-hub/literature",
    "/research-methodology",
    "/scientific-advisory-board",
    "/corrections-policy",
    "/funding-and-conflicts",
    "/publication-workflow",
    "/wholesale",
    "/research-hub/collections",
    "/research-hub/programmes",
    "/explore",
    "/research-hub/programmes/incretin-biology",
    "/research-hub/programmes/growth-hormone-axis",
    "/research-hub/programmes/tissue-repair",
    "/research-hub/programmes/longevity-mitochondrial-biology",
    "/research-hub/programmes/cognitive-peptides",
    "/research-hub/collections/step-programme",
    "/research-hub/collections/surpass-programme",
    "/research-hub/collections/surmount-programme",
    "/research-hub/collections/sustain-programme",
    "/explore/pathways",
    "/explore/pathways/beginner",
    "/explore/pathways/intermediate",
    "/explore/pathways/advanced",
    "/editorial/authors/orp-editorial-team",
    "/editorial/authors/managing-editor",
    "/editorial/reviewers/analytical-review",
    "/editorial/reviewers/scientific-review-panel",
  ];
  const productPaths = products
    .map((product) => product.slug)
    .filter((slug) => slug && !isRetiredProductSlug(slug))
    .map((slug) => `/products/${slug}`);
  const paths = Array.from(new Set([...staticPaths.map((path) => path || "/"), ...productPaths, ...research.map((entry) => entry.path).filter((path) => !isUnpublishedResearchPath(path))]));
  // seo-quick-wins-20261215: lastModified only on pages whose content changed on 15 Dec 2026.
  const updated20261215 = new Set([
    "/", "/about",
    "/products/glow", "/products/klow",
    "/products/retatrutide", "/products/tirz", "/products/bpc-tb500", "/products/bacteriostatic-water",
    "/products/ghk-cu", "/products/bpc-157", "/products/mots-c", "/products/acetic-acid-water",
    "/research-hub/guides/acetic-acid-water-peptide-reconstitution",
    "/research-hub/guides/bacteriostatic-water-vs-sterile-water-reconstitution",
    "/products/epitalon", "/products/humanin",
  ]);
  return paths
    .filter((path) => !isThinNoindexPath(path))
    .map((path) => (updated20261215.has(path) ? { url: `${base}${path}`, lastModified: "2026-12-15" } : { url: `${base}${path}` })); // thin-pages-20261205
}
