"use client";

/**
 * recon-cluster (5 Dec 2026): worked mg/mL example, 3-question fold-away FAQ and cross-links for the
 * bacteriostatic water product page and the laboratory reconstitution guide.
 * Research use only. Concentration arithmetic for laboratory stock solutions; no amounts for use in people or animals.
 * No titles, metas or H1s are set here.
 */
import { Link } from "@/shims/router";
import type { ReactNode } from "react";

const A = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="underline underline-offset-2 hover:text-gold">{children}</Link>
);

export type ReconFaq = { question: string; answer: string };

/** The reconstitution guide's FAQ: identical to the three questions already registered for that guide's FAQPage markup. */
export const RECON_GUIDE_FAQS: readonly ReconFaq[] = [
  {
    question: "What diluent should be used to reconstitute a research peptide?",
    answer:
      "Sterile or bacteriostatic water is the default diluent for most research peptides. Some peptides are more soluble with a small proportion of acetic acid or another co-solvent — always consult compound-specific documentation.",
  },
  {
    question: "Why should peptide solutions not be vortexed?",
    answer:
      "Vortex-induced shear can promote aggregation of sensitive peptides. Gentle swirling until fully dissolved is preferred.",
  },
  {
    question: "How should reconstituted stocks be aliquoted?",
    answer:
      "Aliquot into low-binding vials sized for single use where possible, labelled with peptide, concentration, diluent, date, batch and analyst, then store per the laboratory storage guide.",
  },
];

export const BAC_WATER_FAQS: readonly ReconFaq[] = [
  {
    question: "How do I work out the concentration after adding bacteriostatic water?",
    answer:
      "Divide the peptide mass by the volume of diluent. A 10 mg vial with 2 mL of bacteriostatic water gives 5 mg/mL. The worked example on this page shows the steps.",
  },
  {
    question: "How long can a bacteriostatic water vial be used once opened?",
    answer:
      "The technical data on this page lists 28 days after first puncture and 2 years unopened. Use aseptic technique for every withdrawal and record the date the vial was first opened.",
  },
  {
    question: "When would sterile water or acetic acid water be used instead?",
    answer:
      "Bacteriostatic water contains 0.9% benzyl alcohol, which can matter in cell-based assays and analytical work. Acetic acid water is a different solvent, chosen for solubility rather than preservation. The guides linked below compare them.",
  },
  {
    question: "Which sizes are available, and how is it shipped?",
    answer:
      "Bacteriostatic water is listed in 3 mL and 10 mL vials. UK orders are sent by Royal Mail Tracked 24 with next working day delivery and discreet packaging.",
  },
];

const RELATED = {
  recon: { to: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory Reconstitution Guide" },
  acetic: { to: "/research-hub/guides/acetic-acid-water-peptide-reconstitution", text: "Acetic Acid Water for Reconstituting Lyophilised Research Peptides" },
  bacVsSterile: { to: "/research-hub/guides/bacteriostatic-water-vs-sterile-water-reconstitution", text: "Bacteriostatic vs Sterile Water for Lab Reconstitution" },
  storage: { to: "/research-hub/guides/laboratory-storage-guide", text: "Laboratory Storage and Handling of Peptides" },
  bacProduct: { to: "/products/bacteriostatic-water", text: "Bacteriostatic Water (product page)" },
};

/** Worked example. `product` = wording used on the bacteriostatic water page. */
export function ReconWorkedExample({ product = false, headingClass }: { product?: boolean; headingClass: string }) {
  const diluent = product ? "bacteriostatic water" : "diluent";
  return (
    <div className="space-y-3" data-recon-worked-example>
      <h2 id="worked-example-mg-ml" className={headingClass}>Worked example: concentration in mg/mL</h2>
      <p className="text-sm leading-relaxed text-navy-deep/80">
        Concentration is mass divided by volume. For a 10 mg vial dissolved in 2 mL of {diluent}:
      </p>
      <div className="overflow-hidden border border-border bg-white max-w-xl">
        <table className="w-full text-left text-sm">
          <tbody>
            <tr className="border-b border-border/70"><th scope="row" className="w-1/2 px-3 py-2 font-normal text-muted-foreground">Peptide mass</th><td className="px-3 py-2 text-navy-deep">10 mg</td></tr>
            <tr className="border-b border-border/70"><th scope="row" className="px-3 py-2 font-normal text-muted-foreground">{product ? "Bacteriostatic water added" : "Diluent added"}</th><td className="px-3 py-2 text-navy-deep">2 mL</td></tr>
            <tr><th scope="row" className="px-3 py-2 font-normal text-muted-foreground">Concentration</th><td className="px-3 py-2 font-semibold text-navy-deep">10 mg ÷ 2 mL = 5 mg/mL</td></tr>
          </tbody>
        </table>
      </div>
      <p className="text-sm leading-relaxed text-navy-deep/80">
        Working backwards, volume = mass ÷ target concentration. A 2 mg/mL stock from the same 10 mg vial needs 10 mg ÷ 2 mg/mL = 5 mL.
      </p>
      <p className="text-sm leading-relaxed text-navy-deep/80">
        5 mg/mL is the same as 5,000 µg/mL. The example treats the final volume as the volume of {diluent} added. Use the net peptide content from the certificate of analysis where it is available. This is a concentration calculation for laboratory stock solutions, not an amount for use in people or animals.
      </p>
    </div>
  );
}

export function ReconFaqFold({ items, headingClass, jsonLd = false, id }: { items: readonly ReconFaq[]; headingClass: string; jsonLd?: boolean; id: string }) {
  return (
    <div data-recon-faq>
      <h2 id={id} className={headingClass}>Frequently asked questions</h2>
      <div className="mt-3">
        {items.map((f) => (
          <details key={f.question} className="group border-b border-border py-4 first:border-t">
            <summary className="cursor-pointer font-display text-lg font-semibold leading-snug flex items-start justify-between gap-4 list-none [&::-webkit-details-marker]:hidden">
              <span>{f.question}</span>
              <span className="shrink-0 text-gold text-xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="mt-2 pr-8 text-sm leading-relaxed text-navy-deep/80">{f.answer}</p>
          </details>
        ))}
      </div>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
            }),
          }}
        />
      )}
    </div>
  );
}

function LinkList({ keys }: { keys: (keyof typeof RELATED)[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-navy-deep/80">
      {keys.map((k) => (
        <li key={k}><A to={RELATED[k].to}>{RELATED[k].text}</A></li>
      ))}
    </ul>
  );
}

/** Block appended to the end of the reconstitution guide body: FAQ, then cross-links. */
export function ReconGuideTail() {
  const h2 = "font-display text-2xl font-medium text-navy-deep";
  return (
    <div className="space-y-4" data-recon-guide-tail>
      <ReconFaqFold items={RECON_GUIDE_FAQS} headingClass={h2} id="reconstitution-faq" />
      <h2 className={h2}>Related guides and products</h2>
      <LinkList keys={["bacProduct", "bacVsSterile", "acetic", "storage"]} />
    </div>
  );
}

/** Bacteriostatic water product page only. */
export function BacWaterReconSection({ slug }: { slug: string }) {
  if (slug !== "bacteriostatic-water") return null;
  const h2 = "font-display text-xl font-semibold";
  return (
    <section className="border-t border-border bg-white py-10" aria-labelledby="worked-example-mg-ml" data-recon-cluster>
      <div className="container-x max-w-3xl space-y-10">
        <ReconWorkedExample product headingClass={h2} />
        <ReconFaqFold items={BAC_WATER_FAQS} headingClass={h2} jsonLd id="bac-water-faq" />
        <div className="space-y-3">
          <h2 className={h2}>Related reading</h2>
          <LinkList keys={["recon", "bacVsSterile", "acetic", "storage"]} />
        </div>
      </div>
    </section>
  );
}
