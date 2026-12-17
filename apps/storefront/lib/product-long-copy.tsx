"use client";

/**
 * Long-form product copy for retatrutide, tirzepatide and BPC-157.
 * Approved 5 Dec 2026. Rendered under the buy box only.
 * Does not replace product.description (meta / JSON-LD / buy-box one-liner).
 */
import { Link } from "@/shims/router";
import type { ReactNode } from "react";

const LINK_CLASS = "underline underline-offset-2 hover:text-navy-deep";

function A({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={LINK_CLASS}>
      {children}
    </Link>
  );
}

type LinkSpec = { phrase: string; to: string };

function linkify(text: string, links: LinkSpec[]): ReactNode {
  // Apply longer phrases first so shorter overlapping anchors do not steal them.
  const ordered = [...links].sort((a, b) => b.phrase.length - a.phrase.length);
  type Piece = { t: string; to?: string };
  let parts: Piece[] = [{ t: text }];
  for (const { phrase, to } of ordered) {
    const next: Piece[] = [];
    for (const p of parts) {
      if (p.to || !p.t.includes(phrase)) {
        next.push(p);
        continue;
      }
      const bits = p.t.split(phrase);
      for (let i = 0; i < bits.length; i++) {
        if (bits[i]) next.push({ t: bits[i] });
        if (i < bits.length - 1) next.push({ t: phrase, to });
      }
    }
    parts = next;
  }
  return parts.map((p, i) => (p.to ? <A key={i} to={p.to}>{p.t}</A> : <span key={i}>{p.t}</span>));
}

type Copy = {
  opening: string;
  sections: { heading: string; paragraphs: string[] }[];
  reading: { label: string; to: string }[];
  closing: string;
  links: LinkSpec[];
};

const COPY: Record<string, Copy> = {
  "retatrutide": {
    opening: "RT GLP is Oxford Research Peptides' retatrutide UK catalogue listing: a lyophilised reference peptide supplied for in-vitro laboratory research only.",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "Retatrutide is a synthetic peptide used in the laboratory as a multi-receptor reference ligand. Published research describes activity at three related class B G protein-coupled receptors: the glucagon-like peptide-1 receptor (GLP-1R), the glucose-dependent insulinotropic polypeptide receptor (GIPR) and the glucagon receptor (GCGR). On this catalogue the product is listed under the title RT GLP. It is a laboratory reference material, not a medicine.",
          "Laboratories typically use a documented compound of this class for cell-based receptor assays, binding experiments or signalling readouts such as cyclic AMP. A result obtained in a system that expresses only one of the three receptors should be interpreted for that receptor alone. The published identity and assay context are set out on the retatrutide compound profile.",
        ],
      },
      {
        heading: "Specification",
        paragraphs: [
          "The material is supplied as a white to off-white lyophilised powder in a sealed vial. Sizes listed on this page are 10 mg, 20 mg, 30 mg, 40 mg, 50 mg and 60 mg. Purity ≥99% (HPLC Verified). UK Manufactured.",
          "Molecular formula, mass and other batch-specific values are not restated here. Confirm them against the certificate of analysis that matches the vial.",
        ],
      },
      {
        heading: "Quality documentation",
        paragraphs: [
          "Each vial is dispatched with a batch-matched certificate of analysis. The batch number on the vial and on the certificate must match. The certificate records the methods and results for that batch, including HPLC purity. Current certificates are listed on the certificates of analysis page.",
        ],
      },
      {
        heading: "Storage and handling",
        paragraphs: [
          "Store the sealed, unopened vial at −20 °C, dry and protected from light. Allow the closed vial to reach room temperature before opening, so moisture does not condense on the powder. When the solid is prepared for an assay, divide the solution into labelled, single-use portions and avoid repeated freeze–thaw cycles. Use low-binding tubes and tips, because peptides in dilute solution can be lost to surfaces. General method notes are in the Laboratory Storage Guide and the Laboratory Reconstitution Guide. Browse research peptides UK on the home page, or see the guide to evaluating a UK supplier's documentation.",
        ],
      },
    ],
    reading: [
      { label: "Retatrutide research reference: full compound profile", to: "/compounds/retatrutide" },
      { label: "How to evaluate documentation from a UK research peptide supplier", to: "/research-hub/guides/research-peptides-uk" },
      { label: "How to read a COA", to: "/research-hub/guides/how-to-read-a-coa" },
      { label: "Certificates of analysis", to: "/coas" },
    ],
    closing: "Oxford Research Peptides supplies RT GLP strictly for in-vitro laboratory research. It is not for human or animal consumption, diagnosis or therapeutic use, and it is not a medicine, food or dietary supplement.",
    links: [
      { phrase: "retatrutide compound profile", to: "/compounds/retatrutide" },
      { phrase: "certificate of analysis that matches the vial", to: "/coas" },
      { phrase: "certificates of analysis page", to: "/coas" },
      { phrase: "Laboratory Storage Guide", to: "/research-hub/guides/laboratory-storage-guide" },
      { phrase: "Laboratory Reconstitution Guide", to: "/research-hub/guides/laboratory-reconstitution-guide" },
      { phrase: "research peptides UK", to: "/" },
      { phrase: "guide to evaluating a UK supplier's documentation", to: "/research-hub/guides/research-peptides-uk" },
    ],
  },
  "tirz": {
    opening: "This Tirz research peptide is supplied by Oxford Research Peptides as a lyophilised reference material for in-vitro laboratory research only.",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "Tirz is a synthetic peptide used in the laboratory as a dual-receptor reference ligand. The literature describes activity at two class B G protein-coupled receptors: the glucose-dependent insulinotropic polypeptide receptor (GIPR) and the glucagon-like peptide-1 receptor (GLP-1R). Relative activity at each receptor depends on the assay system, so the two contributions are often measured separately in cells that express one receptor at a time. Common in-vitro readouts include cyclic AMP accumulation, receptor-binding displacement and β-arrestin recruitment.",
          "This page is the catalogue listing for the reference material. It is not a medicine.",
        ],
      },
      {
        heading: "Specification",
        paragraphs: [
          "The peptide is supplied as a white to off-white lyophilised powder in a sealed vial. Sizes listed on this page are 10 mg, 15 mg, 20 mg, 30 mg, 40 mg, 50 mg and 60 mg. Purity ≥99% (HPLC Verified). UK Manufactured.",
          "Do not rely on a generic formula or mass copied from a database. Confirm the values used for identity testing, and all other batch-specific results, on the certificate of analysis that accompanies the vial.",
        ],
      },
      {
        heading: "Quality documentation",
        paragraphs: [
          "A batch-matched certificate of analysis is provided with every dispatch. The batch number on the vial must match the batch number on the certificate. The document records the methods and results for that batch, including HPLC purity. Certificates are collected on the certificates of analysis page.",
        ],
      },
      {
        heading: "Storage and handling",
        paragraphs: [
          "Keep the sealed vial at −20 °C, desiccated and away from light. Bring the unopened vial to room temperature before removing the cap, to limit condensation on the powder. After the solid has been dissolved for laboratory work, prepare labelled, single-use aliquots and avoid repeated freeze–thaw cycles. Long-chain peptides can adsorb to plastic and glass, so low-binding labware is recommended. See the Laboratory Storage Guide and the Laboratory Reconstitution Guide. Browse research peptides UK on the home page, or see the guide to evaluating a UK supplier's documentation.",
        ],
      },
    ],
    reading: [
      { label: "How to evaluate documentation from a UK research peptide supplier", to: "/research-hub/guides/research-peptides-uk" },
      { label: "How to read a COA", to: "/research-hub/guides/how-to-read-a-coa" },
      { label: "Certificates of analysis", to: "/coas" },
    ],
    closing: "Oxford Research Peptides supplies this Tirz research peptide strictly for in-vitro laboratory research. It is not for human or animal consumption, diagnosis or therapeutic use, and it is not a medicine, food or dietary supplement.",
    links: [
      { phrase: "certificate of analysis that accompanies the vial", to: "/coas" },
      { phrase: "certificates of analysis page", to: "/coas" },
      { phrase: "Laboratory Storage Guide", to: "/research-hub/guides/laboratory-storage-guide" },
      { phrase: "Laboratory Reconstitution Guide", to: "/research-hub/guides/laboratory-reconstitution-guide" },
      { phrase: "research peptides UK", to: "/" },
      { phrase: "guide to evaluating a UK supplier's documentation", to: "/research-hub/guides/research-peptides-uk" },
    ],
  },
  "bpc-157": {
    opening: "This BPC-157 UK catalogue listing is a lyophilised reference standard supplied for in-vitro laboratory research only.",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "BPC-157 is a synthetic pentadecapeptide — a linear chain of 15 amino acids — used in the laboratory as a reference standard. Oxford Research Peptides supplies it as a chemically synthesised material for qualified in-vitro work, including analytical method development and cultured-cell assays. It is a laboratory reference material, not a medicine, and it is not an approved medicine in the United Kingdom.",
          "The sequence, formula and a summary of what published papers do and do not show are set out on the BPC-157 compound profile and in What is BPC-157?. Those pages are educational reference. They are not claims about this product, and they should not be read as guidance for use in people or animals.",
        ],
      },
      {
        heading: "Specification",
        paragraphs: [
          "The material is supplied as a white to off-white lyophilised powder in a sealed vial. Sizes listed on this page are 5 mg and 10 mg. Purity ≥99% (HPLC Verified). UK Manufactured.",
          "Batch-specific identity and purity data, including any formula or mass used for the analysis, are given on the certificate of analysis that matches the vial. Use that document rather than a figure copied from elsewhere.",
        ],
      },
      {
        heading: "Quality documentation",
        paragraphs: [
          "Every vial is sent with a batch-matched certificate of analysis. Confirm that the batch number on the label and on the certificate agree. The certificate is the record of the HPLC purity result and the other methods used for that batch. Current documents are listed on the certificates of analysis page.",
        ],
      },
      {
        heading: "Storage and handling",
        paragraphs: [
          "Store the sealed vial at −20 °C, dry and protected from light. Allow it to reach room temperature before opening, so condensation does not wet the powder. When a solution is prepared for an assay, divide it into labelled, single-use portions and avoid repeated freeze–thaw cycles. Use low-binding tubes and tips, because dilute peptide solutions can be lost to surfaces. The Laboratory Storage Guide and the Laboratory Reconstitution Guide set out the general laboratory method. Browse research peptides UK on the home page, or see the guide to evaluating a UK supplier's documentation.",
        ],
      },
    ],
    reading: [
      { label: "BPC-157 compound profile", to: "/compounds/bpc-157" },
      { label: "What is BPC-157?", to: "/research-hub/guides/what-is-bpc-157" },
      { label: "How to evaluate documentation from a UK research peptide supplier", to: "/research-hub/guides/research-peptides-uk" },
      { label: "Certificates of analysis", to: "/coas" },
    ],
    closing: "Oxford Research Peptides supplies BPC-157 strictly for in-vitro laboratory research. It is not for human or animal consumption, diagnosis or therapeutic use, and it is not a medicine, food or dietary supplement.",
    links: [
      { phrase: "BPC-157 compound profile", to: "/compounds/bpc-157" },
      { phrase: "What is BPC-157?", to: "/research-hub/guides/what-is-bpc-157" },
      { phrase: "certificate of analysis that matches the vial", to: "/coas" },
      { phrase: "certificates of analysis page", to: "/coas" },
      { phrase: "Laboratory Storage Guide", to: "/research-hub/guides/laboratory-storage-guide" },
      { phrase: "Laboratory Reconstitution Guide", to: "/research-hub/guides/laboratory-reconstitution-guide" },
      { phrase: "research peptides UK", to: "/" },
      { phrase: "guide to evaluating a UK supplier's documentation", to: "/research-hub/guides/research-peptides-uk" },
    ],
  },
};

export function ProductLongCopy({ slug }: { slug: string }) {
  const copy = COPY[slug];
  if (!copy) return null;
  return (
    <section className="w-full min-w-0 border-t border-border py-10 sm:py-14" aria-label="Product description">
      <div className="container-x min-w-0">
        <div className="min-w-0 max-w-3xl space-y-7">
          <p className="text-sm leading-relaxed text-navy-deep/75">{linkify(copy.opening, copy.links)}</p>
          {copy.sections.map((section) => (
            <div key={section.heading}>
              <h2 className="font-display text-xl font-semibold mb-2">{section.heading}</h2>
              {section.paragraphs.map((para) => (
                <p key={para.slice(0, 40)} className="text-sm leading-relaxed text-navy-deep/75 mb-3 last:mb-0">
                  {linkify(para, copy.links)}
                </p>
              ))}
            </div>
          ))}
          <div>
            <h2 className="font-display text-xl font-semibold mb-2">Related research reading</h2>
            <ul className="list-disc pl-5 text-sm leading-relaxed text-navy-deep/75">
              {copy.reading.map((item) => (
                <li key={item.to + item.label}>
                  <A to={item.to}>{item.label}</A>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm leading-relaxed text-navy-deep/75">{linkify(copy.closing, copy.links)}</p>
        </div>
      </div>
    </section>
  );
}
