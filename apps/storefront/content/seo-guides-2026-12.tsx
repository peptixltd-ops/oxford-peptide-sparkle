// @ts-nocheck -- same convention as the other content clusters
/**
 * SEO go-live 3 Dec 2026 — four research-reference guides (research use only).
 * No named authors or reviewers are claimed (noReviewer): these pages are published by Oxford Research Peptides.
 * Nothing here gives dosing, health or medical guidance, and nothing claims certificates, testing or UK manufacturing.
 */
import type { ReactNode } from "react";
import { QuickAnswer, ScientificDisclaimer } from "@/components/publishing";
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
function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="underline underline-offset-2" href={href}>
      {children}
    </a>
  );
}

const PUBLISHED = "2026-12-03";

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

// ---------------------------------------------------------------------------
// How to read a certificate of analysis
// ---------------------------------------------------------------------------
const howToReadCoa: GuideContent = {
  slug: "how-to-read-a-coa",
  title: "How to read a certificate of analysis",
  description:
    "What a peptide certificate of analysis contains, how to read purity and identity fields, and how to verify a report. Research-use-only reference.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    hero: hero(
      "METHODS GUIDE",
      "How to read a certificate of analysis",
      "What a peptide certificate of analysis typically contains, how to read purity and identity fields, and how to verify a report with the issuing laboratory.",
    ),
    quickAnswer: (
      <QuickAnswer>
        A certificate of analysis (COA) is a batch-specific report from a laboratory. It records what was tested, by which
        method, on which date, and with what result. This page explains the document type so that a researcher can read one
        when they have it. It is not a library of this company’s results, and it does not claim that any product on this site
        has been independently tested.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>What this page is, and is not</H2>
        <P>
          A certificate of analysis (COA) is a batch-specific report from a laboratory. It records what was tested, by which
          method, on which date, and with what result. This page explains the document type so that a researcher can read one
          when they have it. Oxford Research Peptides does not yet publish batch certificates in the company’s own name. This
          page is not a library of our results, and it does not claim that any product on this site has been independently
          tested.
        </P>
        <H2>What a useful report should name</H2>
        <P>
          A useful COA is specific. It should name the compound or catalogue item, a unique batch or lot number that matches
          the vial label, the test methods, the results, the date, and the laboratory that did the work. It should also name the
          client who commissioned the test. If you are relying on a report to document your own materials, the client name
          should be the organisation that actually sent the sample. A report issued to a different client, or a report with no
          verifiable laboratory identity, is not evidence for your batch.
        </P>
        <H2>Identity is not the same as purity</H2>
        <P>
          Identity and purity are not the same thing. Identity is usually supported by a mass-spectrometry result that is
          compared with the theoretical molecular mass of the expected sequence, sometimes together with a chromatographic
          retention time. Purity on many peptide COAs is reported as an HPLC area percent: the share of the main peak in a
          chromatogram at a stated wavelength, not the number of milligrams of peptide in the vial. Residual water, counter-ions
          such as acetate or trifluoroacetate, and leftover solvents can be a meaningful part of the weighed mass even when the
          HPLC purity figure is high. That is why some reports also give a net peptide content, often from amino-acid analysis,
          separately from HPLC purity. The companion guide{" "}
          <A href="/research-hub/guides/peptide-purity-testing-explained">Peptide purity testing explained</A> covers this in
          more detail.
        </P>
        <H2>Other fields, and what a missing field means</H2>
        <P>
          Other fields you may see include appearance (for example, a white lyophilised solid), a stated molecular formula or
          sequence, residual solvent results, water content (often by Karl Fischer titration), and a bacterial endotoxin result
          if that test was requested. If a field is absent, the report does not support a claim about that property. A COA is
          also not a marketing badge: it does not make a material a medicine, it does not authorise human or animal use, and it
          does not replace a pharmaceutical release specification.
        </P>
        <H2>Verification matters more than a logo</H2>
        <P>
          Independent laboratories typically let you confirm a report on their own website using the report number. A
          researcher should use that check, and should look for a match on compound, batch, date and client. Do not treat a
          decorative sample, an incomplete screenshot, or a report that cannot be opened at the laboratory as proof.
        </P>
        <P>
          When this company has independently issued reports in its own name, they should be listed with the batch number, the
          issuing laboratory, and a link to that laboratory’s verification page. Until then, this site should not display sample
          certificates, placeholder batch numbers, or named signatories that cannot be evidenced.
        </P>
        <H2>Related pages</H2>
        <P>
          This page is educational. It is not an offer to supply a certificate with an order, and it is not guidance on using
          any peptide in people or animals. See also <A href="/research-use-only">Research use only</A>.
        </P>
      </Prose>
    ),
  }),
};

// ---------------------------------------------------------------------------
// Peptide purity testing explained
// ---------------------------------------------------------------------------
const purityTesting: GuideContent = {
  slug: "peptide-purity-testing-explained",
  title: "Peptide purity testing explained",
  description:
    "What HPLC area-percent purity, mass-spectrometry identity and net peptide content mean, and what a purity figure does not tell you. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    hero: hero(
      "METHODS GUIDE",
      "Peptide purity testing explained",
      "What HPLC area-percent purity, mass-spectrometry identity and net peptide content mean, and what a high purity figure does not tell you. A research-use-only methods reference, not a report of this company’s testing.",
    ),
    quickAnswer: (
      <QuickAnswer>
        A statement such as “greater than 99% purity” is incomplete unless the method, the batch, and what the percentage
        refers to are clear. HPLC area-percent purity, mass-spectrometry identity and net peptide content measure different
        things. This page is a methods reference, not a statement that Oxford Research Peptides performs these tests, and not a
        certificate for any product on this site.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>What this page is</H2>
        <P>
          This page explains common analytical methods used to describe research peptides. It is a methods reference, not a
          statement that Oxford Research Peptides performs these tests, and not a certificate for any product on this site. It
          is not guidance for human or animal use.
        </P>
        <H2>HPLC area-percent purity</H2>
        <P>
          Reversed-phase high-performance liquid chromatography (RP-HPLC) is the method most often used to quote a purity number
          for a synthetic peptide. The sample is carried by a solvent through a column that separates components by how they
          interact with the stationary phase. A detector, usually ultraviolet, records a chromatogram of peaks. The main-peak
          area divided by the total peak area, at a stated wavelength and method, is reported as area-percent purity. That
          figure is only as meaningful as the method: wavelength, column, gradient and integration rules all affect what is
          counted. International Council for Harmonisation guideline Q2(R2) describes how analytical procedures are validated in
          a regulated setting (<A href="https://www.ich.org/page/quality-guidelines">ich.org/page/quality-guidelines</A>). Many
          research catalogues are not making a pharmaceutical claim when they quote an HPLC number, and a reader should not treat
          an unvalidated figure as one.
        </P>
        <H2>Mass spectrometry and identity</H2>
        <P>
          Mass spectrometry is commonly used to support identity. For a known sequence, the measured mass is compared with the
          theoretical monoisotopic or average mass. A match supports the presence of a species with that mass; it does not, by
          itself, prove purity, and it does not prove biological activity. A useful introduction to mass spectrometry in protein
          and peptide analysis is Domon and Aebersold, Science, 2006 (
          <A href="https://doi.org/10.1126/science.1124619">doi.org/10.1126/science.1124619</A>).
        </P>
        <H2>Net peptide content is a different measurement</H2>
        <P>
          Net peptide content is a different measurement from HPLC purity. HPLC area percent describes the chromatographic
          profile of material that is already in solution and detectable under that method. Net peptide content asks what
          fraction of the weighed solid is actually peptide, after water, residual solvents and counter-ions are taken into
          account. Two vials can show a similar HPLC purity and still contain a different mass of peptide per milligram of
          powder. Laboratories that need an accurate molar concentration often determine net content separately, classically by
          amino-acid analysis, and measure water by a method such as Karl Fischer titration.
        </P>
        <H2>Endotoxin testing is a separate question</H2>
        <P>
          Endotoxin testing, where it is requested, is a separate question again. Pharmacopoeial methods such as the bacterial
          endotoxins test (for example USP general chapter 85, and European Pharmacopoeia 2.6.14) are used to estimate bacterial
          lipopolysaccharide in a sample. A purity chromatogram does not replace that test. This page does not claim that
          materials on this site are endotoxin-tested or sterile.
        </P>
        <H2>How to read a supplier’s purity claim</H2>
        <P>
          A statement such as “greater than 99% purity” is therefore incomplete unless the method, the batch, and what the
          percentage refers to are clear. It is not a safety statement, it is not a licence to use the material in people or
          animals, and it is not a substitute for a verifiable, batch-specific report. When reading any supplier’s purity claim,
          ask: which method, which batch, which laboratory, and can the report be verified? See also{" "}
          <A href="/research-hub/guides/how-to-read-a-coa">How to read a certificate of analysis</A>.
        </P>
        <H2>Sources cited</H2>
        <UL>
          <li>
            International Council for Harmonisation. ICH Q2(R2) Validation of analytical procedures.{" "}
            <A href="https://www.ich.org/page/quality-guidelines">https://www.ich.org/page/quality-guidelines</A>
          </li>
          <li>
            Domon B, Aebersold R. Mass spectrometry and protein analysis. Science. 2006;312(5771):212-217.{" "}
            <A href="https://doi.org/10.1126/science.1124619">https://doi.org/10.1126/science.1124619</A>
          </li>
          <li>
            USP general chapter 85, Bacterial Endotoxins Test, and European Pharmacopoeia 2.6.14, are the official method
            collections for endotoxin testing; consult the current official text rather than a paraphrase.
          </li>
        </UL>
      </Prose>
    ),
  }),
};

// ---------------------------------------------------------------------------
// What is a peptide?
// ---------------------------------------------------------------------------
const whatIsAPeptide: GuideContent = {
  slug: "what-is-a-peptide",
  title: "What is a peptide?",
  description:
    "A plain-English research reference on peptides, amino acids and peptide bonds, with sources. For laboratory education only, not a health or dosing guide.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    hero: hero(
      "BASICS GUIDE",
      "What is a peptide?",
      "A plain-English research-reference explanation of peptides, amino acids and peptide bonds, with sources. For laboratory education only, not a health or dosing guide.",
    ),
    quickAnswer: (
      <QuickAnswer>
        A peptide is a short chain of amino acids linked by peptide bonds. That is the definition used by the US National Human
        Genome Research Institute and by IUPAC. This page is for laboratory education only. It is not a health or dosing guide.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Definition</H2>
        <P>
          A peptide is a short chain of amino acids linked by peptide bonds. The US National Human Genome Research Institute
          defines a peptide in those terms in its public glossary (
          <A href="https://www.genome.gov/genetics-glossary/Peptide">genome.gov/genetics-glossary/Peptide</A>). The
          International Union of Pure and Applied Chemistry (IUPAC) uses the same core idea in its recommendations on amino-acid
          and peptide nomenclature (IUPAC-IUB Joint Commission on Biochemical Nomenclature, European Journal of Biochemistry,
          1984, <A href="https://doi.org/10.1111/j.1432-1033.1984.tb07877.x">doi.org/10.1111/j.1432-1033.1984.tb07877.x</A>;
          see also the IUPAC Gold Book entry for peptide:{" "}
          <A href="https://goldbook.iupac.org/terms/view/P04479">goldbook.iupac.org/terms/view/P04479</A>).
        </P>
        <H2>Amino acids and the peptide bond</H2>
        <P>
          Amino acids are the building blocks. In the peptides discussed in laboratory research, they are usually the standard
          L-alpha-amino acids, though some research sequences include unusual or modified residues. A peptide bond is the amide
          bond formed between the carboxyl group of one amino acid and the amino group of the next. The sequence is written, by
          convention, from the amino (N) terminus to the carboxyl (C) terminus.
        </P>
        <H2>Length is a convenient label</H2>
        <P>
          Length is a convenient label, not a sharp scientific border. Very short chains are often named by residue count
          (dipeptide, tripeptide, and so on). A pentadecapeptide has fifteen residues. Longer chains begin to be described as
          polypeptides, and still longer folded chains as proteins. Different authors draw the peptide-protein boundary at
          different lengths; what matters on a laboratory page is that the sequence and molecular mass are stated clearly.
        </P>
        <H2>How peptides are obtained, in the literature</H2>
        <P>
          Peptides can be isolated from biological sources or made by chemical synthesis, commonly solid-phase peptide
          synthesis. After synthesis, crude material is usually purified, often by reversed-phase HPLC, and may be supplied as a
          lyophilised solid. Those are chemical and manufacturing-process facts in the literature; they are not a description of
          how any particular item in this catalogue was made.
        </P>
        <H2>Laboratory context only</H2>
        <P>
          In a research catalogue, a peptide is a chemical reference material. It may be used, for example, as a ligand in a
          receptor assay, as a standard in an analytical method, or as a starting point for further chemistry. That laboratory
          context is the only use discussed here. This page does not describe medical use, does not suggest any effect in the
          body, and does not give dosing information. For research-use-only terms, see{" "}
          <A href="/research-use-only">Research use only</A>. Related glossary entries include{" "}
          <A href="/research-hub/glossary/amino-acid">amino acid</A>,{" "}
          <A href="/research-hub/glossary/peptide-bond">peptide bond</A> and{" "}
          <A href="/research-hub/glossary/lyophilisation">lyophilisation</A>.
        </P>
        <H2>Sources cited</H2>
        <UL>
          <li>
            National Human Genome Research Institute. Peptide.{" "}
            <A href="https://www.genome.gov/genetics-glossary/Peptide">https://www.genome.gov/genetics-glossary/Peptide</A>
          </li>
          <li>
            IUPAC-IUB Joint Commission on Biochemical Nomenclature. Nomenclature and symbolism for amino acids and peptides.
            Recommendations 1983. Eur J Biochem. 1984;138(1):9-37.{" "}
            <A href="https://doi.org/10.1111/j.1432-1033.1984.tb07877.x">https://doi.org/10.1111/j.1432-1033.1984.tb07877.x</A>
          </li>
          <li>
            IUPAC Gold Book. Peptide.{" "}
            <A href="https://goldbook.iupac.org/terms/view/P04479">https://goldbook.iupac.org/terms/view/P04479</A>
          </li>
        </UL>
      </Prose>
    ),
  }),
};

// ---------------------------------------------------------------------------
// How this site cites sources
// ---------------------------------------------------------------------------
const howWeCite: GuideContent = {
  slug: "how-this-site-cites-sources",
  title: "How this site cites sources",
  description:
    "How to follow the citations on Oxford Research Peptides research pages, what a DOI and PMID are, and how to report a wrong source. Not medical advice.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    hero: hero(
      "EDITORIAL GUIDE",
      "How this site cites sources",
      "How to follow the citations on Oxford Research Peptides research pages, what a DOI and PMID are, and how to tell us if a source is wrong. Educational pages are for laboratory researchers, not for medical advice.",
    ),
    quickAnswer: (
      <QuickAnswer>
        Where a page makes a scientific statement, it should point to a published source, with a resolvable DOI or PMID where
        one exists. A citation supports only what the source actually reports. Educational pages and product pages should stay
        separate. Until a page names a real person as author or reviewer, treat the text as published by Oxford Research
        Peptides.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>What this page is</H2>
        <P>
          Educational pages on this site should let a reader check the science, not just read a summary. This page explains what
          you should see in a source list, how to open those sources, and how to tell us if something is wrong. It is not
          medical advice, and it does not describe how to use any peptide in people or animals.
        </P>
        <H2>What a source list should contain</H2>
        <P>
          Where a page makes a scientific statement, it should point to a published source. Preference is for a primary paper, a
          formal recommendation (for example an IUPAC recommendation), or an official methods text. Each source should be
          written so that it can be found again: authors, year, title, journal or publisher, and a resolvable link. The two most
          useful identifiers are a Digital Object Identifier (DOI), which can be opened as https://doi.org/ followed by the
          identifier, and a PubMed identifier (PMID), which can be opened on PubMed. If a page has no sources for a scientific
          claim, treat that claim as unverified.
        </P>
        <H2>A citation supports only what the source reports</H2>
        <P>
          A citation supports only what the source actually reports. A laboratory method paper does not justify a health claim.
          A clinical trial paper describes that trial; it is not an instruction for the reader, and it is not a reason to buy a
          research chemical. Educational pages and product pages should stay separate.
        </P>
        <H2>Named authors will not be invented</H2>
        <P>
          Until a page names a real person as author or reviewer, treat the text as published by Oxford Research Peptides. We
          will not invent names, job titles or credentials. If named authors and reviewers are added later, their real names and
          a short statement of their relevant experience should appear on the page. The existing editorial policy and editorial
          standards pages describe the intended workflow; those pages should also stay consistent with this rule.
        </P>
        <H2>How to report a problem</H2>
        <P>
          If you find a broken link, a mistyped reference, or a sentence that does not match the cited source, email{" "}
          <A href="mailto:info@oxfordresearchpeptides.com">info@oxfordresearchpeptides.com</A> with the page URL and the
          details. Substantive corrections should be recorded on the page, not made silently. The aim is that a laboratory
          reader can follow every cited claim to a public source and see when the text last changed.
        </P>
        <H2>Related pages already on the site</H2>
        <P>
          <A href="/editorial-policy">Editorial policy</A>, <A href="/editorial-standards">editorial standards</A>,{" "}
          <A href="/research-methodology">research methodology</A> and <A href="/research-use-only">research use only</A>.
        </P>
      </Prose>
    ),
  }),
};

export const seoGuideRegistry: readonly GuideContent[] = [howToReadCoa, purityTesting, whatIsAPeptide, howWeCite];
