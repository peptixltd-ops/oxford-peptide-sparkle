// @ts-nocheck -- same convention as the other content clusters
/**
 * Two research-handling guides, published 5 Dec 2026. Research use only.
 * Source drafts: /workspace/orp/research-guides-2026-12-05/guide-1.md and guide-2.md.
 * No named authors or reviewers are claimed (noReviewer).
 */
import type { ReactNode } from "react";
import { ScientificDisclaimer } from "@/components/publishing";
import type { GuideContent } from "@/content/retatrutide-cluster";
import { RelatedGuides } from "@/components/knowledge/related-guides";

function P({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-relaxed text-navy-deep/90">{children}</p>;
}
function Prose({ children }: { children: ReactNode }) {
  return <div className="space-y-4">{children}</div>;
}
function H2({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-2xl font-medium text-navy-deep">{children}</h2>;
}
function UL({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-navy-deep/90">{children}</ul>;
}
function OL({ children }: { children: ReactNode }) {
  return <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy-deep/90">{children}</ol>;
}
function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="underline underline-offset-2" href={href}>
      {children}
    </a>
  );
}

function TABLE({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}) {
  return (
    <div className="overflow-x-auto border border-navy-deep/10">
      <table className="w-full text-sm">
        <caption className="text-left px-4 py-2 text-xs font-semibold tracking-wide text-gold bg-navy-deep/5">
          {caption}
        </caption>
        <thead>
          <tr className="bg-navy-deep/5">
            {columns.map((c) => (
              <th key={c} scope="col" className="text-left px-4 py-2 font-semibold text-navy-deep border-b border-navy-deep/10">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="odd:bg-white even:bg-navy-deep/[0.02]">
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="text-left px-4 py-2 align-top font-semibold border-b border-navy-deep/5 text-navy-deep">
                    {cell}
                  </th>
                ) : (
                  <td key={j} className="px-4 py-2 align-top border-b border-navy-deep/5 text-navy-deep/90">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const PUBLISHED = "2026-12-05";
const ACETIC_UPDATED = "2026-12-15"; // seo-quick-wins-20261215: comparison table and FAQ added

function hero(kicker: string, title: string, dek: string) {
  return (
    <>
      <div className="text-gold text-[11px] font-bold tracking-[0.3em] mb-3">{kicker}</div>
      <h1 className="font-display text-4xl md:text-5xl font-medium">{title}</h1>
      <p className="mt-4 max-w-3xl text-bone/80 leading-relaxed">{dek}</p>
    </>
  );
}

const base = {
  categoryId: "guides" as const,
  relatedGuides: <RelatedGuides categoryId="guides" heading="Related guides" />,
  editorialNotice: <ScientificDisclaimer />,
  publicationDate: PUBLISHED,
  lastUpdated: PUBLISHED,
};

const aceticFaqs = [
  {
    question: "What is acetic acid water?",
    answer:
      "A 0.6% acetic acid solution in water, used in the laboratory as a slightly acidic diluent when reconstituting some lyophilised research peptides.",
  },
  {
    question: "Is acetic acid water the same as bacteriostatic water?",
    answer:
      "No. Bacteriostatic water contains a preservative (typically 0.9% benzyl alcohol) for repeated access to a vial. Acetic acid water is used to adjust the solvent, not to preserve it.",
  },
  {
    question: "Why might a peptide need acetic acid water?",
    answer:
      "Some sequences dissolve more readily at a slightly acidic pH than in near-neutral water. Use the peptide’s own documentation or a published method before changing diluent.",
  },
  {
    question: "How should acetic acid water be stored?",
    answer:
      "Store the diluent as labelled — for the catalogue product, at room temperature and away from light — and use aseptic technique for every withdrawal. Storage of the reconstituted peptide is a separate step; see the laboratory storage guide.",
  },
  {
    question: "Why is acetic acid used with peptides in the laboratory?",
    answer:
      "Dilute acetic acid lowers the pH of the diluent. Peptides with a net positive charge (basic peptides) often dissolve more readily in a slightly acidic solution than in neutral water, so acetic acid water is one option when a lyophilised peptide will not go into solution.",
  },
  {
    question: "What concentration is acetic acid water?",
    answer:
      "The catalogue product is 0.6% acetic acid in water, supplied in a 10 mL vial. A published method or the compound’s own documentation may specify a different solvent, and that takes precedence.",
  },
  {
    question: "Can acetic acid water be used instead of bacteriostatic water?",
    answer:
      "Not as a like-for-like swap. Acetic acid water changes the pH to help solubility; it contains no preservative. Bacteriostatic water contains 0.9% benzyl alcohol for repeated withdrawals. Choose the diluent by the peptide’s chemistry and the assay design.",
  },
];

const vialFaqs = [
  {
    question: "What is a lyophilised peptide vial?",
    answer:
      "A sealed container of freeze-dried peptide reference material. Most research peptides are supplied in this form because the dry solid is usually more stable than a solution.",
  },
  {
    question: "What temperature should a sealed vial be stored at?",
    answer:
      "A common laboratory default is −20 °C, dry and protected from light. Follow any storage statement that accompanies the batch if it differs.",
  },
  {
    question: "What should be done when a vial first arrives?",
    answer:
      "Confirm the label and batch, put the sealed vial into cold storage, and allow it to warm to room temperature only when it is ready to be opened, so condensation does not wet the solid.",
  },
  {
    question: "Does “HPLC tested” or “research grade” mean the peptide is already in solution?",
    answer:
      "No. Those terms describe the quality of the solid reference material. It still needs correct storage, and it still needs reconstitution before most laboratory assays.",
  },
];

const aceticAcidWater: GuideContent = {
  slug: "acetic-acid-water-peptide-reconstitution",
  title: "Acetic Acid Water for Reconstituting Lyophilised Research Peptides",
  description:
    "What acetic acid water is, how it differs from bacteriostatic water, and when it is used to reconstitute lyophilised peptides. Laboratory use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: ACETIC_UPDATED,
  noReviewer: true,
  faqs: aceticFaqs,
  buildLayout: () => ({
    ...base,
    lastUpdated: ACETIC_UPDATED,
    hero: hero(
      "HANDLING GUIDE",
      "Acetic Acid Water for Reconstituting Lyophilised Research Peptides",
      "This short guide explains what acetic acid water is, how it differs from bacteriostatic water, and when a slightly acidic diluent is used for reconstituting lyophilised research peptides in the laboratory. It is written for in-vitro work only. It is not a protocol for use in people or animals.",
    ),
    mainContent: (
      <Prose>
        <H2>What acetic acid water is</H2>
        <P>
          Acetic acid water is a dilute acetic acid solution in water, used as a laboratory diluent. In the{" "}
          <A href="/products/acetic-acid-water">Oxford Research Peptides catalogue</A> it is listed as a 0.6% acetic acid
          solution, supplied as a 10 mL sterile vial for dissolving lyophilised peptides.
        </P>
        <P>
          It is chosen to change the solvent — usually to a slightly acidic pH — not to preserve the contents of the vial. Some
          peptide sequences dissolve poorly in water at near-neutral pH, and a mild acid can help those solids go into solution.
          That is a solubility decision, not a general rule for every peptide, and it does not replace the compound-specific
          method or the laboratory’s own SOP.
        </P>
        <H2>How it differs from bacteriostatic water</H2>
        <P>
          <A href="/products/bacteriostatic-water">Bacteriostatic water</A> is sterile water with a preservative, most often 0.9%
          benzyl alcohol. The preservative is there to inhibit microbial growth when a laboratory vial is accessed more than
          once. Acetic acid water does not play that role.
        </P>
        <P>The two diluents answer different questions:</P>
        <UL>
          <li>Bacteriostatic water: is a preservative appropriate for repeated withdrawals from a working stock?</li>
          <li>Acetic acid water: does this peptide need a slightly acidic solvent to dissolve?</li>
        </UL>
        <P>
          They should not be treated as interchangeable. For the preservative comparison, see{" "}
          <A href="/research-hub/guides/bacteriostatic-water-vs-sterile-water-reconstitution">
            Bacteriostatic Water vs Sterile Water for Laboratory Reconstitution
          </A>
          . For the general dissolving procedure, see the{" "}
          <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>. Both diluents are
          listed under <A href="/shop/reconstitution-diluents">Reconstitution Diluents</A>.
        </P>
        <P>
          Catalogue sizes also differ. Bacteriostatic water is listed in 3 mL and 10 mL vials; acetic acid water is listed as a
          10 mL vial. Choose the diluent by the peptide’s chemistry and the assay design, not by vial size.
        </P>
        <H2>Acetic acid water vs bacteriostatic water vs sterile water</H2>
        <TABLE
          caption="Three laboratory diluents compared"
          columns={["", "Acetic acid water", "Bacteriostatic water", "Sterile water"]}
          rows={[
            ["Composition", "0.6% acetic acid in water", "Sterile water with 0.9% benzyl alcohol", "Sterile water, nothing added"],
            ["Why it is chosen", "Slightly acidic pH to help some peptides dissolve", "Preservative inhibits microbial growth across repeated withdrawals", "No additive that could affect the peptide or assay"],
            ["Typical laboratory use", "Peptides that dissolve poorly in neutral water, where the method allows", "Working stocks accessed more than once", "Single-use preparations and preservative-sensitive assays"],
            ["Points to check", "pH and residual acid can affect assays; run a vehicle control", "Benzyl alcohol can affect cell assays and show up in HPLC or MS", "No antimicrobial protection once opened"],
            ["Storage as supplied", "Room temperature, away from light", "15–25 °C, away from light; use within 28 days of first puncture", "As labelled by the supplier"],
          ]}
        />
        <P>
          In the catalogue: <A href="/products/acetic-acid-water">Acetic Acid Water (0.6%, 10 mL)</A> ·{" "}
          <A href="/products/bacteriostatic-water">Bacteriostatic Water (3 mL and 10 mL)</A> ·{" "}
          <A href="/shop/reconstitution-diluents">all reconstitution diluents</A>.
        </P>
        <H2>When a slightly acidic diluent is used</H2>
        <P>
          Follow the method that belongs to the peptide and the assay. If a certificate, monograph or published protocol
          specifies a diluent, use that. If a lyophilised solid remains undissolved in a standard water diluent, an acidic option
          is one choice to consider, after checking compatibility.
        </P>
        <P>Two cautions apply in research settings:</P>
        <UL>
          <li>
            Assays and cell-based readouts can respond to pH and to residual acid. A diluent-only (vehicle) control shows
            whether the solvent itself is affecting the result.
          </li>
          <li>
            Analytical methods such as HPLC can show an extra signal from the diluent. A blank prepared with the same acetic
            acid water makes that easier to spot. See{" "}
            <A href="/research-hub/guides/what-is-hplc-purity-analysis">What Is HPLC Purity Analysis?</A>
          </li>
        </UL>
        <P>
          Do not assume that a research peptide supplied as Purity ≥99% (HPLC Verified) must be reconstituted in acetic acid
          water. Purity describes the solid. Solubility depends on the sequence, the salt form and the solvent.
        </P>
        <H2>Laboratory handling and storage</H2>
        <P>Handle acetic acid water with aseptic technique, as with any sterile diluent:</P>
        <UL>
          <li>Record the lot and the date the vial was first opened.</li>
          <li>Wipe the closure, withdraw only what is needed, and reseal promptly.</li>
          <li>Label every reconstituted peptide vial with the peptide, concentration, diluent, date and batch.</li>
          <li>
            Store the diluent as stated on its documentation. The catalogue listing for acetic acid water gives room temperature,
            protected from light.
          </li>
          <li>
            Once a lyophilised peptide has been reconstituted, follow the{" "}
            <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage and Handling guide</A>: a working aliquot
            at 2–8 °C, remaining aliquots stored so that freeze-thaw is limited, and protected from light where relevant.
          </li>
        </UL>
        <P>
          This page does not give assay volumes or set a specification for any catalogue batch. For the wider UK laboratory
          context, see <A href="/research-hub/guides/research-peptides-uk">How to evaluate documentation from a UK research peptide supplier</A>.
        </P>
        <H2>Frequently asked questions</H2>
        <P>
          <strong>What is acetic acid water?</strong> A 0.6% acetic acid solution in water, used in the laboratory as a slightly
          acidic diluent when reconstituting some lyophilised research peptides.
        </P>
        <P>
          <strong>Is acetic acid water the same as bacteriostatic water?</strong> No. Bacteriostatic water contains a
          preservative (typically 0.9% benzyl alcohol) for repeated access to a vial. Acetic acid water is used to adjust the
          solvent, not to preserve it.
        </P>
        <P>
          <strong>Why might a peptide need acetic acid water?</strong> Some sequences dissolve more readily at a slightly acidic
          pH than in near-neutral water. Use the peptide’s own documentation or a published method before changing diluent.
        </P>
        <P>
          <strong>How should acetic acid water be stored?</strong> Store the diluent as labelled — for the catalogue product, at
          room temperature and away from light — and use aseptic technique for every withdrawal. Storage of the reconstituted
          peptide is a separate step; see the{" "}
          <A href="/research-hub/guides/laboratory-storage-guide">laboratory storage guide</A>.
        </P>
        <P>
          <strong>Why is acetic acid used with peptides in the laboratory?</strong> Dilute acetic acid lowers the pH of the
          diluent. Peptides with a net positive charge (basic peptides) often dissolve more readily in a slightly acidic solution
          than in neutral water, so acetic acid water is one option when a lyophilised peptide will not go into solution.
        </P>
        <P>
          <strong>What concentration is acetic acid water?</strong> The catalogue product is 0.6% acetic acid in water, supplied
          in a 10 mL vial. A published method or the compound’s own documentation may specify a different solvent, and that
          takes precedence.
        </P>
        <P>
          <strong>Can acetic acid water be used instead of bacteriostatic water?</strong> Not as a like-for-like swap. Acetic acid
          water changes the pH to help solubility; it contains no preservative. Bacteriostatic water contains 0.9% benzyl alcohol
          for repeated withdrawals. Choose the diluent by the peptide’s chemistry and the assay design.
        </P>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption,
          diagnosis or therapeutic use. Not a medicine, food or dietary supplement. See{" "}
          <A href="/research-use-only">Research Use Only</A>.
        </P>
      </Prose>
    ),
  }),
};

const lyophilisedVialHandling: GuideContent = {
  slug: "handling-lyophilised-peptide-vials",
  title: "Handling a Lyophilised Peptide Vial in the Laboratory",
  description:
    "How to handle a lyophilised peptide vial in the laboratory: storage temperature, receipt, opening and reconstitution. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: vialFaqs,
  buildLayout: () => ({
    ...base,
    hero: hero(
      "HANDLING GUIDE",
      "Handling a Lyophilised Peptide Vial in the Laboratory",
      "Most research peptides supplied in the UK arrive as a lyophilised (freeze-dried) solid in a sealed peptide vial. This guide covers what that vial is, the usual peptide storage temperature before it is opened, and how to handle it on receipt. It is for in-vitro laboratory work only.",
    ),
    mainContent: (
      <Prose>
        <H2>What a lyophilised peptide vial is</H2>
        <P>
          Lyophilisation removes water from a frozen solution under vacuum, leaving a dry cake or powder that is generally more
          stable than a solution. The sealed vial holds that reference material, with a label for the compound and batch. See{" "}
          <A href="/research-hub/glossary/lyophilised-powder">lyophilised powder</A> and{" "}
          <A href="/research-hub/glossary/lyophilisation">lyophilisation</A>.
        </P>
        <P>
          “Research grade” in this setting means the material is supplied as a laboratory reference, not as a medicine. For
          products on this site, identity and purity are documented per batch, including Purity ≥99% (HPLC Verified), and the
          peptides are UK Manufactured. A high purity figure describes the solid in the vial. It does not mean the contents are
          already in solution, and it does not replace careful handling.
        </P>
        <H2>Peptide storage temperature before opening</H2>
        <P>
          For a sealed lyophilised vial, the usual laboratory default is cold, dry storage, often at −20 °C, away from light and
          moisture. Any storage statement that accompanies the batch takes precedence if it differs.
        </P>
        <P>
          Keep the vial sealed until it is needed. Repeated warming of unopened stock, or opening a still-cold vial in humid air,
          can put moisture onto the solid. Full notes on temperature, humidity, light and freeze-thaw are in the{" "}
          <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage and Handling of Peptides</A> guide.
        </P>
        <H2>Receiving and opening a vial</H2>
        <P>When a peptide vial arrives in the laboratory:</P>
        <OL>
          <li>Check the label against the order: compound name, amount and batch number.</li>
          <li>Place the sealed vial into the laboratory’s peptide storage conditions as soon as practical.</li>
          <li>Before opening, let the sealed vial reach room temperature so that moist air does not condense on a still-cold solid.</li>
          <li>
            Open it in an appropriate aseptic workspace, take what is needed, and reseal it promptly, with desiccant if that is
            the laboratory’s practice.
          </li>
          <li>Record the date first opened, and the time out of storage, according to the local SOP.</li>
        </OL>
        <P>
          The same steps apply to a <A href="/products/retatrutide">retatrutide</A> research peptide, a{" "}
          <A href="/products/tirz">tirzepatide</A> vial, <A href="/products/bpc-157">BPC-157</A>,{" "}
          <A href="/products/ghk-cu">GHK-Cu</A>, <A href="/products/mots-c">MOTS-c</A>, or a{" "}
          <A href="/products/tesamorelin">tesamorelin</A>, <A href="/products/ipamorelin">ipamorelin</A> or{" "}
          <A href="/products/cjc-1295-ipamorelin">CJC-1295 / ipamorelin</A> lyophilised vial. The chemistry differs; basic
          handling of a dry vial does not.
        </P>
        <H2>After opening: reconstituting peptides</H2>
        <P>
          A lyophilised solid has to be dissolved before most in-vitro work. That step is{" "}
          <A href="/research-hub/glossary/reconstitution">reconstitution</A>. The{" "}
          <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A> sets out the
          general method: add the chosen diluent slowly down the wall of the vial, swirl gently, and aliquot so that freeze-thaw
          is limited.
        </P>
        <P>
          Diluent choice depends on the peptide and the assay. <A href="/products/bacteriostatic-water">Bacteriostatic water</A>{" "}
          is often used when a working stock will be accessed more than once.{" "}
          <A href="/products/acetic-acid-water">Acetic acid water</A> is a different choice, used when a slightly acidic solvent
          is needed for solubility. Neither diluent is a default for every peptide. See{" "}
          <A href="/research-hub/guides/bacteriostatic-water-vs-sterile-water-reconstitution">
            Bacteriostatic Water vs Sterile Water
          </A>
          .
        </P>
        <P>
          Once in solution, peptide storage temperature changes: a working aliquot is commonly held at 2–8 °C, with unused
          aliquots stored frozen and thawed only once.
        </P>
        <H2>Research peptides in the UK catalogue</H2>
        <P>Examples of lyophilised catalogue vials, and the matching primers where they already exist:</P>
        <UL>
          <li>
            <A href="/products/retatrutide">Retatrutide</A> —{" "}
            <A href="/compounds/retatrutide">Retatrutide compound profile</A>
          </li>
          <li>
            <A href="/products/tirz">Tirzepatide</A> —{" "}
            <A href="/compounds/tirzepatide">Tirzepatide compound profile</A>
          </li>
          <li>
            <A href="/products/bpc-157">BPC-157</A> — <A href="/research-hub/guides/what-is-bpc-157">What is BPC-157?</A>
          </li>
          <li>
            <A href="/products/ghk-cu">GHK-Cu</A> — <A href="/research-hub/guides/what-is-ghk-cu">What is GHK-Cu?</A>
          </li>
          <li>
            <A href="/products/mots-c">MOTS-c</A> — <A href="/research-hub/guides/what-is-mots-c">What is MOTS-c?</A>
          </li>
          <li>
            <A href="/products/tesamorelin">Tesamorelin</A>, <A href="/products/ipamorelin">ipamorelin</A> and{" "}
            <A href="/products/cjc-1295-ipamorelin">CJC-1295 / ipamorelin</A>, including the listed{" "}
            <A href="/products/tesamorelin-ipamorelin">tesamorelin / ipamorelin</A> blend
          </li>
          <li>
            Diluents: <A href="/products/bacteriostatic-water">bacteriostatic water</A> and{" "}
            <A href="/products/acetic-acid-water">acetic acid water</A>
          </li>
        </UL>
        <P>
          For the wider UK context — what research peptides are, and how HPLC testing is documented — see{" "}
          <A href="/research-hub/guides/research-peptides-uk">How to evaluate documentation from a UK research peptide supplier</A> and{" "}
          <A href="/research-hub/guides/peptide-purity-testing-explained">Peptide purity testing explained</A>. The full
          catalogue is on the <A href="/shop">shop</A> page.
        </P>
        <H2>Frequently asked questions</H2>
        <P>
          <strong>What is a lyophilised peptide vial?</strong> A sealed container of freeze-dried peptide reference material.
          Most research peptides are supplied in this form because the dry solid is usually more stable than a solution.
        </P>
        <P>
          <strong>What temperature should a sealed vial be stored at?</strong> A common laboratory default is −20 °C, dry and
          protected from light. Follow any storage statement that accompanies the batch if it differs.
        </P>
        <P>
          <strong>What should be done when a vial first arrives?</strong> Confirm the label and batch, put the sealed vial into
          cold storage, and allow it to warm to room temperature only when it is ready to be opened, so condensation does not
          wet the solid.
        </P>
        <P>
          <strong>Does “HPLC tested” or “research grade” mean the peptide is already in solution?</strong> No. Those terms
          describe the quality of the solid reference material. It still needs correct storage, and it still needs
          reconstitution before most laboratory assays.
        </P>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption,
          diagnosis or therapeutic use. Not a medicine, food or dietary supplement. See{" "}
          <A href="/research-use-only">Research Use Only</A>.
        </P>
      </Prose>
    ),
  }),
};

export const researchHandlingGuideRegistry: readonly GuideContent[] = [aceticAcidWater, lyophilisedVialHandling];
