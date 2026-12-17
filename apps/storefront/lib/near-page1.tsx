"use client";

/**
 * "Common questions" (with FAQPage JSON-LD) and (retatrutide only) "Vial sizes and
 * specification" blocks for six product pages. Approved by the owner 5 Dec 2026.
 * Spec renders after ProductLongCopy; FAQ renders after ProductTechnicalData. Research context paragraphs already come from lib/product-context.ts (wording-variation). Does not touch product
 * data, titles, meta descriptions or H1s. FAQPage JSON-LD is emitted inline,
 * once per page, from the same text that is shown.
 */
import { Link } from "@/shims/router";
import type { ReactNode } from "react";
import { getProduct } from "@/lib/products";
import { faqLd } from "@/lib/seo";

type FaqLink = { text: string; to: string };
type Faq = { question: string; answer: string; links?: FaqLink[] };
type Extras = { faqs: Faq[] };

const EXTRAS: Record<string, Extras> = {
  epitalon: {
    faqs: [
      {
        question: "What is epitalon?",
        answer:
          "Epitalon, also written epithalon, is a synthetic tetrapeptide with the sequence Ala-Glu-Asp-Gly (AEDG). It is described in the literature as a short peptide bioregulator and is used in in-vitro cell-culture experiments.",
      },
      {
        question: "How is epitalon supplied and stored?",
        answer:
          "It is supplied as a white to off-white lyophilised powder in a sealed 10 mg vial, Purity ≥99% (HPLC Verified) and UK Manufactured. Store the sealed vial at −20 °C or colder, dry and protected from light. The laboratory storage guide sets out general handling.",
        links: [{ text: "laboratory storage guide", to: "/research-hub/guides/laboratory-storage-guide" }],
      },
      {
        question: "How is it reconstituted for laboratory work, and what else is in this category?",
        answer:
          "The laboratory reconstitution guide covers preparing stock solutions, and bacteriostatic water is stocked as a laboratory diluent. Browse related reference peptides in Copper Peptides & Bioregulators.",
        links: [
          { text: "laboratory reconstitution guide", to: "/research-hub/guides/laboratory-reconstitution-guide" },
          { text: "bacteriostatic water", to: "/products/bacteriostatic-water" },
          { text: "Copper Peptides & Bioregulators", to: "/shop/copper-peptides-bioregulators" },
        ],
      },
    ],
  },
  humanin: {
    faqs: [
      {
        question: "What is Humanin?",
        answer:
          "Humanin is a 24-amino-acid peptide whose sequence is encoded by an open reading frame within the mitochondrial 16S rRNA gene (MT-RNR2). It is one of the mitochondrial-derived peptides and is used as a defined reference peptide in in-vitro cell-culture experiments.",
      },
      {
        question: "How is Humanin supplied and stored?",
        answer:
          "It is supplied as a white to off-white lyophilised powder in a sealed 10 mg vial, Purity ≥99% (HPLC Verified) and UK Manufactured. Store the sealed vial at −20 °C or colder, dry and protected from light. The laboratory storage guide sets out general handling.",
        links: [{ text: "laboratory storage guide", to: "/research-hub/guides/laboratory-storage-guide" }],
      },
      {
        question: "What is it used for in the laboratory, and where is the background reading?",
        answer:
          "Typical in-vitro uses are cell-culture models of oxidative stress, endoplasmic-reticulum stress and apoptosis, and results apply to the cell system tested. Our What is MOTS-c? guide covers a related mitochondrial-derived peptide, and you can browse Mitochondrial & Redox Research for related reference compounds.",
        links: [
          { text: "What is MOTS-c?", to: "/research-hub/guides/what-is-mots-c" },
          { text: "Mitochondrial & Redox Research", to: "/shop/mitochondrial-research" },
        ],
      },
    ],
  },
  "ghrp-2": {
    faqs: [
      {
        question: "Which receptor does GHRP-2 act on?",
        answer:
          "GHRP-2 is an agonist at GHSR-1a, the growth hormone secretagogue receptor, which is also called the ghrelin receptor. It is used as a reference ligand in in-vitro binding and signalling assays.",
      },
      {
        question: "How is GHRP-2 supplied and stored?",
        answer:
          "It is supplied as a white to off-white lyophilised powder in a sealed 10 mg vial. Store the unopened vial at −20 °C, dry and protected from light. The laboratory storage guide sets out general handling.",
        links: [{ text: "laboratory storage guide", to: "/research-hub/guides/laboratory-storage-guide" }],
      },
      {
        question: "Where can I read the research background on GHRP-2?",
        answer:
          "Our What is GHRP-2? guide summarises the published receptor pharmacology, and the GHRP-2 compound profile gives the identity and assay context. Browse related reference peptides in Growth Hormone & Growth Factor Research.",
        links: [
          { text: "What is GHRP-2?", to: "/research-hub/guides/what-is-ghrp-2" },
          { text: "GHRP-2 compound profile", to: "/compounds/ghrp-2" },
          { text: "Growth Hormone & Growth Factor Research", to: "/shop/growth-hormone-research" },
        ],
      },
    ],
  },
  "thymosin-alpha-1": {
    faqs: [
      {
        question: "What is thymosin alpha-1?",
        answer:
          "Thymosin alpha-1 is a 28-amino-acid peptide that matches the N-terminal sequence of prothymosin alpha. It is used as a defined reference peptide in immune-cell culture and signalling experiments.",
      },
      {
        question: "What is it used for in the laboratory?",
        answer:
          "Typical in-vitro uses include Toll-like receptor signalling assays in cultured dendritic cells and cytokine measurements in lymphocyte and monocyte cultures. Results apply to the cell system tested.",
      },
      {
        question: "How is thymosin alpha-1 supplied, and where is the background reading?",
        answer:
          "It is supplied as a white to off-white lyophilised powder in a sealed 10 mg vial, stored at −20 °C. Read the What is Thymosin Alpha-1? guide and the compound profile for the published context, or browse Thymosins & Peptide Fragments.",
        links: [
          { text: "What is Thymosin Alpha-1?", to: "/research-hub/guides/what-is-thymosin-alpha-1" },
          { text: "compound profile", to: "/compounds/thymosin-alpha-1" },
          { text: "Thymosins & Peptide Fragments", to: "/shop/thymosins-peptide-fragments" },
        ],
      },
    ],
  },
  gonadorelin: {
    faqs: [
      {
        question: "What is gonadorelin?",
        answer:
          "Gonadorelin is a synthetic decapeptide with the same amino acid sequence as gonadotropin-releasing hormone (GnRH). It is used as a defined reference agonist for the GnRH receptor.",
      },
      {
        question: "Which in-vitro systems is it used in?",
        answer:
          "Typical systems are cells that express the GnRH receptor, including cultured pituitary-derived cells, where binding and downstream signalling such as calcium release are measured. Results apply to the cell system tested.",
      },
      {
        question: "How is gonadorelin supplied, and where is the background reading?",
        answer:
          "It is supplied as a white to off-white lyophilised powder in a sealed 2 mg vial, stored at −20 °C. See the What is Gonadorelin? guide and the compound profile, or browse Neuropeptide Research.",
        links: [
          { text: "What is Gonadorelin?", to: "/research-hub/guides/what-is-gonadorelin" },
          { text: "compound profile", to: "/compounds/gonadorelin" },
          { text: "Neuropeptide Research", to: "/shop/neuropeptide-research" },
        ],
      },
    ],
  },
  "mots-c": {
    faqs: [
      {
        question: "What is MOTS-c?",
        answer:
          "MOTS-c is a 16-amino-acid peptide encoded in mitochondrial DNA, in the 12S rRNA gene. It belongs to the group of mitochondrial-derived peptides and is used as a reference peptide in cell-based metabolism research.",
      },
      {
        question: "How is MOTS-c supplied and stored?",
        answer:
          "It is supplied as a white to off-white lyophilised powder in sealed 10 mg and 40 mg vials. Store the unopened vial at −20 °C, dry and protected from light. The laboratory storage guide covers general handling.",
        links: [{ text: "laboratory storage guide", to: "/research-hub/guides/laboratory-storage-guide" }],
      },
      {
        question: "Where can I read the research background on MOTS-c?",
        answer:
          "The What is MOTS-c? guide summarises the published literature at the assay level. Related reference compounds are listed under Mitochondrial & Redox Research.",
        links: [
          { text: "What is MOTS-c?", to: "/research-hub/guides/what-is-mots-c" },
          { text: "Mitochondrial & Redox Research", to: "/shop/mitochondrial-research" },
        ],
      },
      {
        question: "What is MOTS-c reconstituted with, and how is the solution stored?",
        answer:
          "Laboratories usually start with bacteriostatic or sterile water, as set out in the Laboratory Reconstitution Guide. The solution is then held at 2–8 °C for up to 28 days under sterile conditions, in single-use aliquots.",
        links: [{ text: "Laboratory Reconstitution Guide", to: "/research-hub/guides/laboratory-reconstitution-guide" }],
      },
      {
        question: "How is MOTS-c shipped?",
        answer: "UK orders are sent by Royal Mail Tracked 24 with next working day delivery and discreet packaging. See the shipping policy.",
        links: [{ text: "shipping policy", to: "/shipping-policy" }],
      },
    ],
  },
  "acetic-acid-water": {
    faqs: [
      {
        question: "What is acetic acid water used for?",
        answer:
          "It is a 0.6% acetic acid diluent used to dissolve lyophilised peptides in the laboratory, particularly those that do not dissolve readily in neutral water. Check compatibility with your downstream assay.",
        links: [
          {
            text: "dissolve lyophilised peptides",
            to: "/research-hub/guides/acetic-acid-water-peptide-reconstitution",
          },
        ],
      },
      {
        question: "How does it differ from bacteriostatic water?",
        answer:
          "Acetic acid water is 0.6% acetic acid in water. Bacteriostatic water is sterile water containing 0.9% benzyl alcohol. The choice depends on the peptide and the assay, as the reconstitution guide explains.",
        links: [
          { text: "Bacteriostatic water", to: "/products/bacteriostatic-water" },
          { text: "reconstitution guide", to: "/research-hub/guides/laboratory-reconstitution-guide" },
        ],
      },
      {
        question: "Where can I find the laboratory method and related diluents?",
        answer:
          "See Acetic Acid Water for Reconstituting Lyophilised Research Peptides and the Laboratory Reconstitution Guide for method notes, or browse all Reconstitution Diluents.",
        links: [
          {
            text: "Acetic Acid Water for Reconstituting Lyophilised Research Peptides",
            to: "/research-hub/guides/acetic-acid-water-peptide-reconstitution",
          },
          { text: "Laboratory Reconstitution Guide", to: "/research-hub/guides/laboratory-reconstitution-guide" },
          { text: "Reconstitution Diluents", to: "/shop/reconstitution-diluents" },
        ],
      },
    ],
  },
  tirz: {
    faqs: [
      {
        question: "Which receptors does Tirz act on in published research?",
        answer:
          "Published research describes Tirz as a dual agonist at the GIP receptor (GIPR) and the GLP-1 receptor (GLP-1R). In the laboratory it is used as a dual-receptor reference ligand, for example in cAMP signalling assays in receptor-expressing cell lines.",
      },
      {
        question: "Which vial sizes are listed, and how is it supplied?",
        answer:
          "Sealed lyophilised vials are listed at 10, 15, 20, 30, 40, 50 and 60 mg, as a white to off-white powder. Purity ≥99% (HPLC Verified). UK Manufactured. Each vial is dispatched with a batch-matched certificate of analysis.",
      },
      {
        question: "How should Tirz be stored before and after reconstitution?",
        answer:
          "Keep the sealed vial at −20 °C, dry and protected from light. Once reconstituted for an assay, hold the solution at 2–8 °C for up to 28 days under sterile conditions, divided into single-use aliquots to limit freeze–thaw. See the laboratory storage guide.",
        links: [{ text: "laboratory storage guide", to: "/research-hub/guides/laboratory-storage-guide" }],
      },
      {
        question: "Which diluent is used to reconstitute it in the laboratory?",
        answer:
          "Bacteriostatic or sterile water is the usual starting point for lyophilised peptides; the right choice depends on the assay. The Laboratory Reconstitution Guide covers the method, and Bacteriostatic vs Sterile Water explains the difference.",
        links: [
          { text: "Laboratory Reconstitution Guide", to: "/research-hub/guides/laboratory-reconstitution-guide" },
          { text: "Bacteriostatic vs Sterile Water", to: "/research-hub/guides/bacteriostatic-water-vs-sterile-water-reconstitution" },
        ],
      },
    ],
  },
  "bpc-157": {
    faqs: [
      {
        question: "What is BPC-157 in chemical terms?",
        answer:
          "BPC-157 is a synthetic linear pentadecapeptide with the sequence GEPPPGKPADDAGLV (CAS 137525-51-0, molecular weight about 1419.5 g/mol). It is supplied as a laboratory reference material for in-vitro research. The BPC-157 compound profile gives the published context.",
        links: [{ text: "BPC-157 compound profile", to: "/compounds/bpc-157" }],
      },
      {
        question: "How should a BPC-157 vial be stored?",
        answer:
          "Store the sealed 5 mg or 10 mg vial at −20 °C, dry and away from light, and let it reach room temperature before opening. A reconstituted solution is held at 2–8 °C for up to 28 days under sterile conditions; freeze spare aliquots rather than refreezing one working stock.",
      },
      {
        question: "What is BPC-157 usually reconstituted with in the lab?",
        answer:
          "Most laboratories start with bacteriostatic water or sterile water, chosen by how the stock will be used. The Laboratory Reconstitution Guide sets out the general method.",
        links: [{ text: "Laboratory Reconstitution Guide", to: "/research-hub/guides/laboratory-reconstitution-guide" }],
      },
      {
        question: "How is BPC-157 shipped?",
        answer: "UK orders are sent by Royal Mail Tracked 24 with next working day delivery and discreet packaging. See the shipping policy.",
        links: [{ text: "shipping policy", to: "/shipping-policy" }],
      },
    ],
  },
  "bpc-tb500": {
    faqs: [
      {
        question: "What does the BPC-157 / TB-500 Mix contain?",
        answer:
          "It combines two reference peptides in one lyophilised vial: BPC-157, a synthetic 15-residue peptide, and TB-500, a peptide based on a fragment of thymosin beta-4. It is listed as a 10 mg or 20 mg blend. Background reading: What is TB-500?",
        links: [{ text: "What is TB-500?", to: "/research-hub/guides/what-is-tb-500" }],
      },
      {
        question: "Why use a blend rather than two separate vials?",
        answer:
          "A blend lets a laboratory run multi-compound in-vitro comparisons from a single, consistently prepared vial. Where each peptide needs to be varied independently, the single-peptide listings for BPC-157 and TB-500 are the better fit.",
        links: [
          { text: "BPC-157", to: "/products/bpc-157" },
          { text: "TB-500", to: "/products/tb-500" },
        ],
      },
      {
        question: "How should the mix be stored?",
        answer:
          "Keep the sealed vial at −20 °C, dry and protected from light. After reconstitution, store the solution at 2–8 °C for up to 28 days under sterile conditions, in labelled single-use aliquots.",
      },
      {
        question: "Is it for human use?",
        answer:
          "No. It is supplied strictly for in-vitro laboratory research. It is not a medicine and is not for human or veterinary use. Read the research use only statement.",
        links: [{ text: "research use only statement", to: "/research-use-only" }],
      },
    ],
  },
  klow: {
    faqs: [
      {
        question: "What is in KLOW?",
        answer:
          "KLOW is an 80 mg multi-peptide research blend that lists four peptides: KPV, LL-37, GHK-Cu and TB-500, supplied together as one lyophilised powder. The GLOW and KLOW blend composition guide covers each component.",
        links: [{ text: "GLOW and KLOW blend composition guide", to: "/research-hub/guides/glow-and-klow-blend-composition" }],
      },
      {
        question: "How is KLOW different from GLOW?",
        answer:
          "GLOW is a 70 mg blend of GHK-Cu, BPC-157 and TB-500. KLOW adds KPV and LL-37 alongside GHK-Cu and TB-500, and does not list BPC-157. Compare them under Research Blends.",
        links: [
          { text: "GLOW", to: "/products/glow" },
          { text: "Research Blends", to: "/shop/research-blends" },
        ],
      },
      {
        question: "How should KLOW be stored and reconstituted?",
        answer:
          "Store the sealed vial at −20 °C, dry and away from light. For in-vitro work it is usually reconstituted with bacteriostatic or sterile water, then held at 2–8 °C for up to 28 days. See the Laboratory Reconstitution Guide.",
        links: [{ text: "Laboratory Reconstitution Guide", to: "/research-hub/guides/laboratory-reconstitution-guide" }],
      },
      {
        question: "How is KLOW shipped?",
        answer: "UK orders are sent by Royal Mail Tracked 24 with next working day delivery and discreet packaging. See the shipping policy.",
        links: [{ text: "shipping policy", to: "/shipping-policy" }],
      },
    ],
  },
  "ghk-cu": {
    faqs: [
      {
        question: "What is GHK-Cu?",
        answer:
          "GHK-Cu is the copper(II) complex of the tripeptide glycyl-L-histidyl-L-lysine (GHK). It is used as a copper-binding reference peptide in in-vitro research. The What is GHK-Cu? guide summarises the published literature.",
        links: [{ text: "What is GHK-Cu?", to: "/research-hub/guides/what-is-ghk-cu" }],
      },
      {
        question: "Which sizes are listed?",
        answer:
          "GHK-Cu is listed in sealed 50 mg and 100 mg vials, supplied as a lyophilised powder. Purity ≥99% (HPLC Verified). UK Manufactured.",
      },
      {
        question: "How should GHK-Cu be stored?",
        answer:
          "Keep the sealed vial at −20 °C, dry and protected from light. Once in solution, store it at 2–8 °C for up to 28 days under sterile conditions and limit freeze–thaw by aliquoting.",
      },
      {
        question: "Which diluent is used for GHK-Cu in the laboratory?",
        answer:
          "Bacteriostatic or sterile water is the usual choice. Bacteriostatic vs Sterile Water explains when each is preferred.",
        links: [{ text: "Bacteriostatic vs Sterile Water", to: "/research-hub/guides/bacteriostatic-water-vs-sterile-water-reconstitution" }],
      },
    ],
  },
  retatrutide: {
    faqs: [
      {
        question: "Which receptors does retatrutide act on in published research?",
        answer:
          "Published research describes retatrutide as acting at three related receptors: GLP-1R, GIPR and the glucagon receptor (GCGR). It is used as a multi-receptor reference ligand in in-vitro assays. The compound profile sets out the published identity and assay context.",
        links: [{ text: "compound profile", to: "/compounds/retatrutide" }],
      },
      {
        question: "Why is this product listed as RT GLP?",
        answer:
          "RT GLP is the catalogue title for our retatrutide research peptide listing. It is a lyophilised reference peptide supplied for in-vitro laboratory research only.",
      },
      {
        question: "Which vial sizes are available, and how do I confirm batch details?",
        answer:
          "Sealed lyophilised vials are listed from 10 mg to 60 mg. Each vial is dispatched with a batch-matched certificate of analysis, and current certificates are listed on the certificates of analysis page. Browse the full range in the shop.",
        links: [
          { text: "certificates of analysis page", to: "/coas" },
          { text: "shop", to: "/shop" },
        ],
      },
      {
        question: "How should RT GLP vials be stored?",
        answer:
          "Keep the sealed vial at −20 °C, dry and protected from light, and let it reach room temperature before opening. Once reconstituted for an assay, hold the solution at 2–8 °C for up to 28 days under sterile conditions, divided into single-use aliquots.",
      },
      {
        question: "Which diluent is used to reconstitute it in the laboratory?",
        answer:
          "Bacteriostatic or sterile water is the usual starting point; follow the assay method where it names a diluent. See the Laboratory Reconstitution Guide.",
        links: [{ text: "Laboratory Reconstitution Guide", to: "/research-hub/guides/laboratory-reconstitution-guide" }],
      },
    ],
  },
};

function renderAnswer(item: Faq): ReactNode {
  const links = item.links ?? [];
  let parts: { t: string; to?: string }[] = [{ t: item.answer }];
  for (const { text, to } of links) {
    const next: { t: string; to?: string }[] = [];
    let done = false;
    for (const p of parts) {
      const i = !done && !p.to ? p.t.indexOf(text) : -1;
      if (i < 0) {
        next.push(p);
        continue;
      }
      done = true;
      if (i > 0) next.push({ t: p.t.slice(0, i) });
      next.push({ t: text, to });
      if (i + text.length < p.t.length) next.push({ t: p.t.slice(i + text.length) });
    }
    parts = next;
  }
  return (
    <>
      {parts.map((p, i) =>
        p.to ? (
          <Link key={i} to={p.to} className="underline underline-offset-2 hover:text-gold">
            {p.t}
          </Link>
        ) : (
          <span key={i}>{p.t}</span>
        ),
      )}
    </>
  );
}

function VialSpec({ slug }: { slug: string }) {
  const product = getProduct(slug);
  if (!product) return null;
  const sizes = product.variants.map((v) => v.label.replace(/(\d)\s*(mg|mL)$/i, "$1 $2"));
  const rows: [string, string][] = [
    ["Vial sizes", sizes.join(", ")],
    ["Form", "White to off-white lyophilised powder in a sealed vial"],
    ["Purity", "Purity ≥99% (HPLC Verified)"],
    ["Origin", "UK Manufactured"],
    ["Documentation", "Batch-matched certificate of analysis with every vial"],
    ["Use", "In-vitro laboratory research only"],
  ];
  return (
    <section className="w-full min-w-0 border-t border-border py-10" aria-labelledby="vial-spec">
      <div className="container-x min-w-0">
        <div className="min-w-0 max-w-3xl">
          <h2 id="vial-spec" className="font-display text-xl font-semibold mb-3">Vial sizes and specification</h2>
          <dl className="text-sm leading-relaxed text-navy-deep/75 divide-y divide-border border-y border-border">
            {rows.map(([k, val]) => (
              <div key={k} className="grid grid-cols-3 gap-4 py-2.5">
                <dt className="font-semibold text-navy-deep">{k}</dt>
                <dd className="col-span-2">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** Retatrutide only: "Vial sizes and specification", built from the product record. */
export function NearPage1Spec({ slug }: { slug: string }) {
  return slug === "retatrutide" ? <VialSpec slug={slug} /> : null;
}

/** Fold-away "Common questions" block with matching FAQPage JSON-LD. */
export function NearPage1Faq({ slug }: { slug: string }) {
  const extras = EXTRAS[slug];
  if (!extras) return null;
  return (
    <>
      <section className="border-t border-border bg-white py-10" aria-labelledby="product-faq">
        <div className="container-x max-w-3xl">
          <div className="text-gold text-xs font-bold tracking-[0.25em] mb-3">FAQS</div>
          <h2 id="product-faq" className="font-display text-2xl font-medium mb-6">Common questions</h2>
          <div>
            {extras.faqs.map((item) => (
              <details key={item.question} className="group border-b border-border py-4 first:border-t">
                <summary className="cursor-pointer font-display text-lg font-semibold leading-snug flex items-start justify-between gap-4 list-none [&::-webkit-details-marker]:hidden">
                  <span>{item.question}</span>
                  <span className="shrink-0 text-gold text-xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <div className="text-sm text-muted-foreground mt-2 leading-relaxed pr-8">{renderAnswer(item)}</div>
              </details>
            ))}
          </div>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd(extras.faqs)) }}
        />
      </section>
    </>
  );
}
