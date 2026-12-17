"use client";
import { Fragment } from "react";
import type { Product, Variant } from "@/lib/products";
import { Link } from "@/shims/router";
import { SHOP_CATEGORIES, shopCategoryPath } from "@/lib/shop-categories";
import { PRODUCT_CONTEXT } from "@/lib/product-context";

/** In-content links (internal link map, 4 Dec 2026). Frozen retatrutide/tirzepatide/semaglutide slugs are deliberately absent. */
const GUIDE_LINK: Record<string, { to: string; lead: string; text: string }> = {
  epitalon: { to: "/research-hub/guides/laboratory-storage-guide", lead: "For laboratory handling, see our guide to ", text: "laboratory storage and handling of peptides" },
  humanin: { to: "/research-hub/guides/laboratory-storage-guide", lead: "For laboratory handling, see our guide to ", text: "laboratory storage and handling of peptides" },
  "ghk-cu": { to: "/research-hub/guides/laboratory-reconstitution-guide", lead: "For laboratory handling, see our ", text: "laboratory reconstitution guide" },
  "tb-500": { to: "/research-hub/guides/laboratory-reconstitution-guide", lead: "For laboratory handling, see our ", text: "laboratory reconstitution guide" },
  "mots-c": { to: "/research-hub/guides/laboratory-storage-guide", lead: "For laboratory handling, see our guide to ", text: "laboratory storage and handling of peptides" },
  "bacteriostatic-water": { to: "/research-hub/tools/peptide-calculator", lead: "To work out diluent volumes and stock concentrations, use our ", text: "laboratory peptide calculator" },
};
const RELATED_RESEARCH: Record<string, { to: string; text: string }[]> = {
  pinealon: [{ to: "/products/epitalon", text: "Epitalon 10mg research peptide" }],
  testagen: [{ to: "/products/epitalon", text: "Epitalon 10mg research peptide" }],
  cartalax: [{ to: "/products/epitalon", text: "Epitalon 10mg research peptide" }],
  ovagen: [{ to: "/products/epitalon", text: "Epitalon 10mg research peptide" }],
  // The staged "What is Epitalon?" guide is unpublished. When it is approved and live, add:
  //   { to: "/research-hub/guides/what-is-epitalon", text: "What is Epitalon?" },
  epitalon: [
    { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory Reconstitution Guide" },
    { to: "/products/pinealon", text: "Pinealon research peptide" },
    { to: "/products/testagen", text: "Testagen research peptide" },
    { to: "/products/bacteriostatic-water", text: "Bacteriostatic Water (laboratory diluent)" },
  ],
  humanin: [
    { to: "/research-hub/guides/what-is-mots-c", text: "What is MOTS-c?" },
    { to: "/products/mots-c", text: "MOTS-c research peptide" },
    { to: "/products/ss-31", text: "SS-31 research peptide" },
    { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory Reconstitution Guide" },
  ],
  tesamorelin: [{ to: "/research-hub/guides/what-is-tesamorelin", text: "What is Tesamorelin?" }],
  ipamorelin: [{ to: "/research-hub/guides/what-is-ipamorelin", text: "What is Ipamorelin?" }],
  "cjc-1295-no-dac": [{ to: "/research-hub/guides/what-is-cjc-1295", text: "What is CJC-1295?" }],
  "cjc-1295-ipamorelin": [{ to: "/research-hub/guides/what-is-cjc-1295", text: "What is CJC-1295?" }, { to: "/research-hub/guides/what-is-ipamorelin", text: "What is Ipamorelin?" }],
  "tesamorelin-ipamorelin": [{ to: "/research-hub/guides/what-is-tesamorelin", text: "What is Tesamorelin?" }, { to: "/research-hub/guides/what-is-ipamorelin", text: "What is Ipamorelin?" }],
  selank: [{ to: "/research-hub/guides/what-is-selank", text: "What is Selank?" }],
  "bpc-tb500": [
    { to: "/research-hub/guides/bpc-157-mechanism-of-action", text: "BPC-157 mechanism of action" },
    { to: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
  ],
  glow: [
    { to: "/research-hub/guides/bpc-157-mechanism-of-action", text: "BPC-157 mechanism of action" },
    { to: "/research-hub/guides/what-is-ghk-cu", text: "What is GHK-Cu?" },
    { to: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
  ],
  "bpc-157": [
    { to: "/compounds/bpc-157", text: "BPC-157 compound profile" },
    { to: "/research-hub/guides/bpc-157-mechanism-of-action", text: "BPC-157 mechanism of action" },
    { to: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
  ],
  "ghk-cu": [{ to: "/research-hub/guides/what-is-ghk-cu", text: "What is GHK-Cu?" }],
  "tb-500": [{ to: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" }],
  "mots-c": [{ to: "/research-hub/guides/what-is-mots-c", text: "What is MOTS-c?" }, { to: "/products/humanin", text: "Humanin 10mg research peptide" }],
  klow: [
    { to: "/research-hub/guides/what-is-ghk-cu", text: "What is GHK-Cu?" },
    { to: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
  ],
  "ahk-cu": [{ to: "/research-hub/guides/what-is-ghk-cu", text: "What is GHK-Cu?" }],
  "ss-31": [{ to: "/research-hub/guides/what-is-ss-31", text: "What is SS-31?" }, { to: "/research-hub/guides/what-is-mots-c", text: "What is MOTS-c?" }, { to: "/products/humanin", text: "Humanin 10mg research peptide" }],
  "ghrp-2": [{ to: "/research-hub/guides/what-is-ghrp-2", text: "What is GHRP-2?" }, { to: "/compounds/ghrp-2", text: "GHRP-2 compound profile" }],
  gonadorelin: [{ to: "/research-hub/guides/what-is-gonadorelin", text: "What is Gonadorelin?" }, { to: "/compounds/gonadorelin", text: "Gonadorelin compound profile" }],
  eloralintide: [{ to: "/compounds/eloralintide", text: "Eloralintide compound profile" }],
  "thymosin-alpha-1": [{ to: "/research-hub/guides/what-is-thymosin-alpha-1", text: "What is Thymosin Alpha-1?" }, { to: "/compounds/thymosin-alpha-1", text: "Thymosin alpha-1 compound profile" }],
  "igf-lr3": [{ to: "/compounds/igf-lr3", text: "IGF-1 LR3 compound profile" }],
  vip: [{ to: "/compounds/vip", text: "VIP compound profile" }],
  "bacteriostatic-water": [
    { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory Reconstitution Guide" },
    { to: "/research-hub/guides/acetic-acid-water-peptide-reconstitution", text: "Acetic Acid Water for Reconstituting Lyophilised Research Peptides" },
  ],
  "acetic-acid-water": [
    { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory Reconstitution Guide" },
    { to: "/research-hub/guides/acetic-acid-water-peptide-reconstitution", text: "Acetic Acid Water for Reconstituting Lyophilised Research Peptides" },
  ],
};

/** Lab-handling guides added to "Related research" on the top-selling product pages (seo-quick-wins-20261215). */
const RECON_GUIDE = { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory Reconstitution Guide" };
const VIAL_GUIDE = { to: "/research-hub/guides/handling-lyophilised-peptide-vials", text: "Handling a lyophilised peptide vial" };
const DILUENT_GUIDE = { to: "/research-hub/guides/bacteriostatic-water-vs-sterile-water-reconstitution", text: "Bacteriostatic vs sterile water for lab reconstitution" };
const STORAGE_GUIDE = { to: "/research-hub/guides/laboratory-storage-guide", text: "Laboratory storage and handling of peptides" };
const LAB_GUIDES: Record<string, { to: string; text: string }[]> = {
  retatrutide: [{ to: "/compounds/retatrutide", text: "Retatrutide compound profile" }, RECON_GUIDE, VIAL_GUIDE, DILUENT_GUIDE],
  tirz: [RECON_GUIDE, VIAL_GUIDE, DILUENT_GUIDE],
  "bpc-157": [RECON_GUIDE, VIAL_GUIDE],
  "bpc-tb500": [RECON_GUIDE, VIAL_GUIDE, DILUENT_GUIDE],
  klow: [{ to: "/research-hub/guides/glow-and-klow-blend-composition", text: "GLOW and KLOW blend composition" }, RECON_GUIDE, VIAL_GUIDE],
  "ghk-cu": [VIAL_GUIDE, DILUENT_GUIDE],
  "mots-c": [RECON_GUIDE, VIAL_GUIDE],
  "bacteriostatic-water": [DILUENT_GUIDE, STORAGE_GUIDE],
};

/** Identity rows for the top-selling products. Only values already published on this site's compound pages, or
 *  fixed by the sequence/listing itself, are shown; anything uncertain is left out (seo-quick-wins-20261215). */
// Storage/stability rows for the two new peptides: general lyophilised-peptide guidance only (no product-specific shelf-life or solution-stability figures).
const NEW_PEPTIDE_STORAGE: Record<string, Row[]> = {
  epitalon: [
    { label: "Storage Temperature, Unopened", value: "−20 °C or colder, sealed, dry and protected from light" },
    { label: "Storage Temperature, Opened", value: "−20 °C or colder, tightly resealed; minimise freeze–thaw cycles and moisture exposure" },
    { label: "Reconstitution Stability", value: "Limited in solution: prepare fresh where possible; otherwise aliquot and freeze, avoiding repeated freeze–thaw cycles" },
  ],
  humanin: [
    { label: "Storage Temperature, Unopened", value: "−20 °C or colder, sealed, dry and protected from light" },
    { label: "Storage Temperature, Opened", value: "−20 °C or colder, tightly resealed; minimise freeze–thaw cycles and moisture exposure" },
    { label: "Reconstitution Stability", value: "Limited in solution (sequence contains oxidation-prone Cys and Met residues): prepare fresh where possible; otherwise aliquot and freeze, avoiding repeated freeze–thaw cycles" },
  ],
};

const IDENTIFIERS: Record<string, Row[]> = {
  epitalon: [
    { label: "CAS Number", value: "307297-39-8" },
    { label: "Sequence", value: "Ala-Glu-Asp-Gly (AEDG, 4 residues)" },
    { label: "Molecular Formula", value: "C14H22N4O9" },
    { label: "Molecular Weight", value: "≈ 390.35 g/mol" },
  ],
  retatrutide: [
    { label: "CAS Number", value: "2381089-83-2" },
    { label: "Research Code", value: "LY3437943" },
  ],
  tirz: [
    { label: "CAS Number", value: "2023788-19-2" },
    { label: "Research Code", value: "LY3298176" },
    { label: "Molecular Formula", value: "C225H348N48O68" },
    { label: "Molecular Weight", value: "≈ 4813.5 g/mol" },
  ],
  "bpc-157": [
    { label: "CAS Number", value: "137525-51-0" },
    { label: "Sequence", value: "GEPPPGKPADDAGLV (15 residues)" },
    { label: "Molecular Formula", value: "C62H98N16O22" },
    { label: "Molecular Weight", value: "≈ 1419.5 g/mol" },
  ],
  "ghk-cu": [{ label: "Composition", value: "Copper(II) complex of the tripeptide glycyl-L-histidyl-L-lysine (GHK)" }],
  "mots-c": [{ label: "Sequence", value: "MRWQEMGYIFYPRKLR (16 residues)" }],
  "bpc-tb500": [{ label: "Components", value: "BPC-157 and TB-500 (thymosin beta-4 fragment)" }],
  klow: [{ label: "Components", value: "KPV, LL-37, GHK-Cu and TB-500" }],
};

function categoriesFor(slug: string): { to: string; text: string }[] {
  return SHOP_CATEGORIES.filter((c) => c.products.includes(slug)).map((c) => ({
    to: shopCategoryPath(c.slug),
    text: c.name,
  }));
}

function relatedFor(slug: string): { to: string; text: string }[] {
  const seen = new Set<string>();
  const out: { to: string; text: string }[] = [];
  for (const l of [...(RELATED_RESEARCH[slug] ?? []), ...(LAB_GUIDES[slug] ?? []), ...categoriesFor(slug)]) {
    if (seen.has(l.to)) continue;
    seen.add(l.to);
    out.push(l);
  }
  return out;
}

/**
 * Editorial + technical data block shown beneath the buy box on every
 * product page. Content is derived from the product record so each item
 * gets a consistent, catalogue-style presentation.
 */

const purityLabel = (purity: string) =>
  purity.replace(/^>/, "≥").replace(/\s*Purity\s*$/i, "").trim();

const isLiquid = (p: Product) => p.slug === "bacteriostatic-water";
const isAceticAcidWater = (p: Product) => p.slug === "acetic-acid-water";

export function productTitle(p: Product) {
  if (isAceticAcidWater(p)) return `${p.name} — Sterile Diluent (0.6%)`;
  if (isLiquid(p)) return `${p.name} — Laboratory Diluent (${p.purity})`;
  return `${p.name} — Research Grade (Lyophilised, HPLC ${purityLabel(p.purity)})`;
}

type Row = { label: string; value: string };
type Group = { heading: string; rows: Row[] };

function groups(p: Product, variant: Variant): Group[] {
  const liquid = isLiquid(p);
  const acetic = isAceticAcidWater(p);
  return [
    {
      heading: "Identification",
      rows: [
        { label: "Product Name", value: productTitle(p) },
        { label: "Catalogue Number", value: `${p.slug}-${variant.id}`.toLowerCase() },
        { label: "Available Sizes", value: p.variants.map((v) => v.label).join(", ") },
        ...(IDENTIFIERS[p.slug] ?? []),
        ...(PRODUCT_CONTEXT[p.slug]
          ? [
              { label: "Compound Class", value: PRODUCT_CONTEXT[p.slug].cls },
              { label: "Research Area", value: PRODUCT_CONTEXT[p.slug].area },
            ]
          : []),
      ],
    },
    {
      heading: "Physical & Chemical Properties",
      rows: acetic
        ? [
            { label: "Appearance", value: "Clear, colourless liquid" },
            { label: "Grade", value: "Sterile Diluent" },
            { label: "Composition", value: "0.6% acetic acid" },
            { label: "Format", value: "Sealed vial" },
          ]
        : [
            {
              label: "Appearance",
              value: liquid
                ? "Clear, colourless sterile solution"
                : "White to off-white lyophilised powder",
            },
            {
              label: "Purity",
              value: liquid
                ? "USP-grade water with 0.9% benzyl alcohol"
                : `${purityLabel(p.purity)} by HPLC — verified by third-party analysis`,
            },
            { label: "Format", value: liquid ? "Sealed multi-use vial" : "Sealed lyophilised vial" },
          ],
    },
    {
      heading: "Research Use & Safety",
      rows: [
        {
          label: "Intended Use",
          value: "For laboratory research use only. Not for human or veterinary use.",
        },
        {
          label: "Caution",
          value:
            "Handle using appropriate PPE and in compliance with relevant laboratory safety standards.",
        },
      ],
    },
    {
      heading: "Storage, Handling & Stability",
      rows: acetic
        ? [
            { label: "Storage Temperature", value: "Room temperature, away from light" },
            { label: "Handling", value: "Use aseptic technique for every withdrawal" },
          ]
        : liquid
          ? [
              { label: "Storage Temperature", value: "15–25 °C, protect from light" },
              { label: "Shelf Life", value: "28 days after first puncture; 2 years unopened" },
              { label: "Handling", value: "Use aseptic technique for every withdrawal" },
            ]
          : NEW_PEPTIDE_STORAGE[p.slug] ?? [
              { label: "Storage Temperature, Unopened", value: "-20 °C recommended for long-term storage" },
              { label: "Storage Temperature, Opened", value: "-20 °C, minimise freeze–thaw cycles" },
              { label: "Shelf Life", value: "2 years unopened under recommended conditions" },
              {
                label: "Reconstitution Stability",
                value: "Stable for up to 28 days at 2–8 °C in aqueous solution under sterile conditions",
              },
            ],
    },
  ];
}


/** Stable 0-3 index from the slug, used to vary boilerplate phrasing per product. */
function wordingVariant(slug: string): number {
  const pinned = PRODUCT_CONTEXT[slug]?.variant;
  if (pinned !== undefined) return pinned;
  let h = 5381;
  for (let i = 0; i < slug.length; i++) h = ((h << 5) + h + slug.charCodeAt(i)) >>> 0;
  return h % 4;
}

function usageText(p: Product, solution: boolean, guide: string): string {
  const c = PRODUCT_CONTEXT[p.slug];
  const n = p.name;
  const sizes = p.variants.map((v) => v.label).join(", ");
  const form = solution ? "sterile solution" : "lyophilised solid";
  const cls = c?.cls ?? "research material";
  const area = c?.area ?? "laboratory research";
  switch (wordingVariant(p.slug)) {
    case 0:
      return `${n} is supplied as a ${form} in a sealed vial (${sizes}). It is listed for ${area}, and the guidelines below cover ${guide}.`;
    case 1:
      return `For ${area}, ${n} ships as a ${form}: ${cls}. Available sizes: ${sizes}. Our ${guide} guidelines are set out below.`;
    case 2:
      return `Each ${n} vial (${sizes}) is supplied as a ${form}, a format that supports stability on the shelf and simple handling at the bench. Product type: ${cls}. Please read the ${guide} guidelines that follow.`;
    default:
      return `${n}: ${cls}, supplied as a ${form} for ${area}. See the guidelines below for ${guide}.`;
  }
}

function qualityText(p: Product, solution: boolean): string {
  const n = p.name;
  const made = solution ? "prepared" : "synthesised";
  switch (wordingVariant(p.slug)) {
    case 0:
      return `Each ${n} batch is ${made} under a controlled process and passes quality control for the purity and stability that researchers need. A batch-matched certificate of analysis is available for every vial we dispatch.`;
    case 1:
      return `${n} batches are ${made} through a controlled process and tested against strict purity and stability standards. Every vial we dispatch can be matched to a certificate of analysis for its own batch.`;
    case 2:
      return `Quality control for ${n} covers purity and stability, and each batch is ${made} through a controlled process. A batch-matched certificate of analysis is available for each vial dispatched.`;
    default:
      return `Researchers need consistent purity and stability, so each ${n} batch is ${made} in a controlled process and quality-tested. Batch-matched certificates of analysis are available for every vial we dispatch.`;
  }
}

export function ProductTechnicalData({ p, variant }: { p: Product; variant: Variant }) {
  const title = productTitle(p);
  const liquid = isLiquid(p);
  const acetic = isAceticAcidWater(p);
  const solution = liquid || acetic;
  const related = relatedFor(p.slug);

  return (
    <section className="w-full min-w-0 border-t border-border py-10 sm:py-14">
      <div className="container-x min-w-0">
        <div className="grid min-w-0 grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
          <div className="min-w-0 space-y-7">
            {PRODUCT_CONTEXT[p.slug]?.ctx && (
              <div>
                <h2 className="font-display text-xl font-semibold mb-2">About {p.name}</h2>
                <p className="text-sm leading-relaxed text-navy-deep/75">{PRODUCT_CONTEXT[p.slug].ctx}</p>
              </div>
            )}
            <div>
              <h2 className="font-display text-xl font-semibold mb-2">Usage and Storage</h2>
              <p className="text-sm leading-relaxed text-navy-deep/75">
                {usageText(p, solution, acetic ? "storage" : liquid ? "handling and storage" : "reconstitution and storage")}
                {GUIDE_LINK[p.slug] && (
                  <>
                    {" "}
                    {GUIDE_LINK[p.slug].lead}
                    <Link to={GUIDE_LINK[p.slug].to} className="underline underline-offset-2 hover:text-navy-deep">
                      {GUIDE_LINK[p.slug].text}
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold mb-2">Quality Assurance</h2>
              <p className="text-sm leading-relaxed text-navy-deep/75">
                {qualityText(p, solution)}
              </p>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold mb-2">Legal and Safety Information</h2>
              <p className="text-sm leading-relaxed text-navy-deep/75">
                {[
                  <>Oxford Research Peptides provides {title} strictly for scientific and research use. Our products are </>,
                  <>{p.name} is supplied by Oxford Research Peptides for scientific research only. It is </>,
                  <>Strictly for scientific and research use: Oxford Research Peptides provides {p.name} on that basis alone, and it is </>,
                  <>Our {p.name} is offered strictly for scientific and research use and, like all our products, is </>,
                ][wordingVariant(p.slug)]}
                <em className="italic">not designed for human consumption or clinical application.</em>
              </p>
            </div>
            {related.length > 0 && (
              <div>
                <h2 className="font-display text-xl font-semibold mb-2">Related research</h2>
                <ul className="list-disc pl-5 text-sm leading-relaxed text-navy-deep/75">
                  {related.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="underline underline-offset-2 hover:text-navy-deep">
                        {l.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h2 className="font-display text-2xl font-medium mb-4">Technical Data</h2>
            <div className="overflow-hidden border border-border bg-white">
              <table className="w-full table-fixed text-left text-sm">
                <tbody>
                  {groups(p, variant).map((g) => (
                    <Fragment key={g.heading}>
                      <tr className="bg-muted/60">
                        <th
                          colSpan={2}
                          scope="colgroup"
                          className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-navy-deep sm:px-4"
                        >
                          {g.heading}
                        </th>
                      </tr>
                      {g.rows.map((r) => (
                        <tr key={g.heading + r.label} className="border-t border-border/70 align-top">
                          <th
                            scope="row"
                            className="w-2/5 px-3 py-2.5 text-xs font-normal text-muted-foreground sm:px-4 sm:text-sm"
                          >
                            {r.label}
                          </th>
                          <td className="px-3 py-2.5 text-xs text-navy-deep sm:px-4 sm:text-sm break-words">
                            {r.value}
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
