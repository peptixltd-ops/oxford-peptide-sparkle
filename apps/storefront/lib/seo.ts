// Central SEO helper — emits canonical, og:*, twitter:*, JSON-LD, and optional noindex.
// Every leaf route should call this from head() to guarantee consistent metadata.
import { SEO_METADATA } from "./seo-metadata";

const BRAND_SUFFIX = " | Oxford Research Peptides";
export const TITLE_LIMIT = 60;
export const DESCRIPTION_LIMIT = 155;

function fitWords(text: string, limit: number): string {
  if (text.length <= limit) return text;
  const prefix = text.slice(0, limit + 1);
  const boundary = prefix.lastIndexOf(" ");
  return (boundary > 0 ? prefix.slice(0, boundary) : text.slice(0, limit))
    .replace(/[\s,;:—|/-]+$/, "");
}

const SHORT_BRAND_SUFFIX = " | Oxford";

/**
 * Product-page <title> / og:title / twitter:title.
 * Always keeps the full product name. If name + brand would be very long,
 * shorten or drop the brand suffix rather than cutting the name or adding
 * an ellipsis.
 */
function productPageTitle(productName: string): string {
  const full = `${productName}${BRAND_SUFFIX}`;
  if (full.length <= TITLE_LIMIT) return full;
  const shortened = `${productName}${SHORT_BRAND_SUFFIX}`;
  if (shortened.length <= TITLE_LIMIT) return shortened;
  return productName;
}

/** Narrow per-product <title> / og:title / twitter:title overrides. Descriptions are untouched. */
const PRODUCT_TITLE_OVERRIDES: Record<string, string> = {
  "/products/retatrutide": "Retatrutide Research Peptide UK | Oxford Research Peptides",
  "/products/tirz": "Tirz Research Peptide UK | Oxford Research Peptides",
};

/**
 * Metadata-only shortening that stops on a clause or sentence boundary, so a
 * trimmed summary never ends on a dangling fragment such as "Purity ≥99% (HPLC".
 */
function fitBoundary(text: string, limit: number): string {
  const balanced = (s: string) => (s.match(/\(/g)?.length ?? 0) === (s.match(/\)/g)?.length ?? 0);
  const ends: number[] = [];
  for (const mark of [". ", ", ", "; "]) {
    let i = text.indexOf(mark);
    while (i !== -1) {
      ends.push(i + mark.length - 1);
      i = text.indexOf(mark, i + 1);
    }
  }
  ends.sort((a, b) => b - a);
  for (const end of ends) {
    const candidate = text.slice(0, end).replace(/[\s,;:.—|/-]+$/, "");
    if (candidate.length > 0 && candidate.length <= limit && balanced(candidate)) return candidate;
  }
  return fitWords(text, limit);
}

/** Metadata-only normalization: never mutate the visible content registries. */
export function seoText(path: string, originalTitle: string, originalDescription: string) {
  const editorial = SEO_METADATA[path.replace(/\/$/, "") || "/"];
  const topic = (editorial?.topic ?? originalTitle
    .replace(/\s*[—|]\s*Oxford Research Peptides.*$/, "")
    .replace(/\s*—\s*(Research Guide|Literature Review|Research Programme|Study Collection|Compound Reference|Glossary|Comparison|Mechanism|Laboratory Methodology|Peptide Research Reading Path)$/, ""))
    .replace(/\s+/g, " ").trim();
  const isProductPage = (path.replace(/\/$/, "") || "/").startsWith("/products/");
  const pathKey = path.replace(/\/$/, "") || "/";
  // Product pages: use the full catalogue name, never the long editorial SEO topic
  // and never fitWords/TITLE_LIMIT truncation, so tab titles are not cut mid-word.
  // A narrow per-product override (retatrutide only) wins when present.
  const title = PRODUCT_TITLE_OVERRIDES[pathKey]
    ?? (isProductPage
      ? productPageTitle(
          originalTitle
            .replace(/\s*[—|]\s*Oxford Research Peptides.*$/, "")
            .replace(/\s+/g, " ")
            .trim(),
        )
      : editorial?.topic
        ? `${topic}${BRAND_SUFFIX}`
        : `${fitWords(topic, TITLE_LIMIT - BRAND_SUFFIX.length)}${BRAND_SUFFIX}`);
  const source = (editorial?.description ?? originalDescription).replace(/\s+/g, " ").trim();
  let description = source;
  if (source.length > DESCRIPTION_LIMIT) {
    // Reserve the explicit restriction rather than losing it at the end of a long summary.
    const restriction = /(?:research[ -]use[ -]only|(?:laboratory|in[ -]vitro).*research only|not for human consumption)/i.test(originalDescription)
      ? " For laboratory research only." : "";
    description = `${fitBoundary(source, DESCRIPTION_LIMIT - restriction.length - 1).replace(/[.!?]+$/, "")}.${restriction}`;
  }
  return { title, description };
}

export const SITE_URL = "https://oxfordresearchpeptides.com";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export type SeoOptions = {
  path: string;
  title: string;
  description: string;
  ogType?: "website" | "article" | "product";
  ogImage?: string;
  noindex?: boolean;
  /** JSON-LD objects to emit as <script type="application/ld+json"> tags. */
  jsonLd?: readonly Record<string, unknown>[];
};

export function seo(opts: SeoOptions) {
  const { title, description } = seoText(opts.path, opts.title, opts.description);
  const url = `${SITE_URL}${opts.path}`;
  const image = opts.ogImage ?? DEFAULT_OG_IMAGE;
  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:type", content: opts.ogType ?? "website" },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
  ];
  if (opts.noindex) {
    meta.push({ name: "robots", content: "noindex, nofollow" });
  }
  // The <Breadcrumbs> component already emits the page's BreadcrumbList, so drop any second one
  // passed through head() (two lists on one page confuse parsers). Frozen pages are left as-is.
  // FAQPage markup is only allowed where the questions and answers are actually visible on the page
  // (the dedicated "-faq" guides and compound pages). Elsewhere it is dropped, never fabricated.
  const faqVisible = /^\/(compounds\/|research-hub\/guides\/[a-z0-9-]*-faq$|research-hub\/guides\/acetic-acid-water-peptide-reconstitution$|research-hub\/guides\/bacteriostatic-water-vs-sterile-water-reconstitution$|research-hub\/guides\/handling-lyophilised-peptide-vials$|research-hub\/guides\/(?:what-is-(?:semax|kpv|cagrilintide)|glow-and-klow-blend-composition)$|research-hub\/guides\/laboratory-reconstitution-guide$|research-hub\/guides\/what-is-(?:tesamorelin|ipamorelin|cjc-1295|ghrp-2|gonadorelin|thymosin-alpha-1|selank|ss-31)$)/.test(opts.path);
  const ld = (opts.jsonLd ?? []).filter((obj) => {
    const type = (obj as { "@type"?: string })["@type"];
    // Always drop BreadcrumbList: the <Breadcrumbs> component already emits it.
    // Frozen paths (retatrutide/tirzepatide) used to skip this filter, which
    // left two lists on those compound and literature pages.
    if (type === "BreadcrumbList") return false;
    if (isFrozenSchemaPath(opts.path)) return true;
    return type !== "FAQPage" || faqVisible;
  });
  const scripts = ld.map((obj) => ({
    type: "application/ld+json",
    children: JSON.stringify(obj),
  }));
  return {
    meta,
    links: [{ rel: "canonical", href: url }],
    ...(scripts.length ? { scripts } : {}),
  };
}

// ---------------------------------------------------------------------------
// JSON-LD builders — small helpers so route heads stay declarative.
// ---------------------------------------------------------------------------

export const ORGANIZATION_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Oxford Research Peptides",
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.ico`,
} as const;

/** Stable id so other nodes can reference the organisation within the same page. */
export const ORG_ID = `${SITE_URL}/#organization`;

/**
 * Pages whose copy and markup are intentionally frozen (solicitor review pending).
 * Every new schema change below is skipped for these paths so their output is byte-identical to before.
 */
export const isFrozenSchemaPath = (path: string) => /retatrutide|tirzepatide|\/products\/tirz\/?$/i.test(path);

/**
 * Full organisation node. Every value here is already published in the site footer
 * (legal entity, company number, registered address, public email). Nothing is invented:
 * no sameAs/social links, no phone, no ratings.
 */
export function organizationLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: "Oxford Research Peptides",
    alternateName: "Oxford Peptides",
    legalName: "Oxford Research Syndicate Ltd",
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/oxford-logo.webp`, width: 532, height: 192 },
    description: "Supplier of research peptides and reference materials for in-vitro laboratory research use only. Not for human or veterinary use.",
    email: "info@oxfordresearchpeptides.com",
    identifier: { "@type": "PropertyValue", propertyID: "Companies House number", value: "17207898" },
    address: {
      "@type": "PostalAddress",
      streetAddress: "131a Movers Lane",
      addressLocality: "Barking",
      addressRegion: "Essex",
      postalCode: "IG11 7UQ",
      addressCountry: "GB",
    },
  };
}

export function websiteLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "Oxford Research Peptides",
    inLanguage: "en-GB",
    publisher: { "@id": ORG_ID },
  };
}

export function breadcrumbLd(
  items: readonly { name: string; path?: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name === "Home" && it.path === "/" ? "Research Peptides UK" : it.name,
      ...(it.path ? { item: `${SITE_URL}${it.path}` } : {}),
    })),
  };
}

export interface ArticleLdOpts {
  path: string;
  headline: string;
  description: string;
  datePublished: string;
  dateModified: string;
  authorName: string;
  reviewerName?: string;
  image?: string;
}

export function articleLd(opts: ArticleLdOpts): Record<string, unknown> {
  if (!isFrozenSchemaPath(opts.path)) {
    return {
      "@context": "https://schema.org",
      "@type": "Article",
      mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${opts.path}` },
      headline: opts.headline,
      description: opts.description,
      datePublished: opts.datePublished,
      dateModified: opts.dateModified,
      author: { "@type": "Organization", name: opts.authorName, url: SITE_URL },
      // reviewedBy is not a valid Article property in schema.org, so it is left out of the markup here.
      publisher: { "@type": "Organization", "@id": ORG_ID, name: "Oxford Research Peptides", url: SITE_URL, logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/oxford-logo.webp`, width: 532, height: 192 } },
      image: opts.image ?? DEFAULT_OG_IMAGE,
      inLanguage: "en-GB",
    };
  }
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${opts.path}` },
    headline: opts.headline,
    description: opts.description,
    datePublished: opts.datePublished,
    dateModified: opts.dateModified,
    author: { "@type": "Person", name: opts.authorName },
    ...(opts.reviewerName
      ? { reviewedBy: { "@type": "Person", name: opts.reviewerName } }
      : {}),
    publisher: ORGANIZATION_LD,
    image: opts.image ?? DEFAULT_OG_IMAGE,
  };
}

export interface ChemicalSubstanceLdOpts {
  path: string;
  name: string;
  alternateName?: readonly string[];
  description: string;
  molecularFormula?: string;
  molecularWeight?: string;
  identifier?: readonly { propertyID: string; value: string }[];
}

export function chemicalSubstanceLd(
  opts: ChemicalSubstanceLdOpts,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ChemicalSubstance",
    "@id": `${SITE_URL}${opts.path}`,
    name: opts.name,
    ...(opts.alternateName?.length ? { alternateName: opts.alternateName } : {}),
    description: opts.description,
    ...(opts.molecularFormula ? { molecularFormula: opts.molecularFormula } : {}),
    ...(opts.molecularWeight
      ? { molecularWeight: { "@type": "QuantitativeValue", value: opts.molecularWeight, unitText: "g/mol" } }
      : {}),
    ...(opts.identifier?.length
      ? {
          identifier: opts.identifier.map((id) => ({
            "@type": "PropertyValue",
            propertyID: id.propertyID,
            value: id.value,
          })),
        }
      : {}),
  };
}

export function faqLd(
  items: readonly { question: string; answer: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export interface DefinedTermLdOpts {
  path: string;
  name: string;
  description: string;
  termCode?: string;
  inDefinedTermSet?: string;
  sameAs?: readonly string[];
}

/**
 * Emits a schema.org DefinedTerm for glossary / receptor / concept pages.
 * Helps AI search engines model page content as a named entity.
 */
export function definedTermLd(
  opts: DefinedTermLdOpts,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    "@id": `${SITE_URL}${opts.path}#term`,
    name: opts.name,
    description: opts.description,
    url: `${SITE_URL}${opts.path}`,
    ...(opts.termCode ? { termCode: opts.termCode } : {}),
    ...(opts.inDefinedTermSet
      ? {
          inDefinedTermSet: {
            "@type": "DefinedTermSet",
            name: opts.inDefinedTermSet,
          },
        }
      : {}),
    ...(opts.sameAs?.length ? { sameAs: opts.sameAs } : {}),
  };
}

// ---------------------------------------------------------------------------
// Trust / EEAT schema helpers — Person, AboutPage, WebPage, MedicalWebPage.
// ---------------------------------------------------------------------------

export interface PersonLdOpts {
  name: string;
  jobTitle?: string;
  description?: string;
  url?: string;
  sameAs?: readonly string[];
  affiliation?: string;
}

export function personLd(opts: PersonLdOpts): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: opts.name,
    ...(opts.jobTitle ? { jobTitle: opts.jobTitle } : {}),
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.url ? { url: opts.url } : {}),
    ...(opts.sameAs?.length ? { sameAs: opts.sameAs } : {}),
    ...(opts.affiliation
      ? { affiliation: { "@type": "Organization", name: opts.affiliation } }
      : {}),
  };
}

export function aboutPageLd(path: string, name: string, description: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${SITE_URL}${path}`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    isPartOf: ORGANIZATION_LD,
  };
}

export function webPageLd(path: string, name: string, description: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}${path}`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    isPartOf: ORGANIZATION_LD,
  };
}

export function medicalWebPageLd(
  path: string,
  name: string,
  description: string,
  aspect: string = "ResearchAspect",
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "@id": `${SITE_URL}${path}`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    aspect,
    isPartOf: ORGANIZATION_LD,
  };
}

