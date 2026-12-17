// @ts-nocheck -- same convention as the other content clusters
/**
 * Content expansion, 4 December 2026 (Europe/London).
 * New pillar: Research Peptides UK. Populates the what-is-bpc-157 placeholder.
 * Research use only. Does not change retatrutide, tirzepatide or semaglutide pages.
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
function OL({ children }: { children: ReactNode }) {
  return <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy-deep/90">{children}</ol>;
}
function A({ href, external, children }: { href: string; external?: boolean; children: ReactNode }) {
  return (
    <a className="underline underline-offset-2" href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}

function RelatedResearch({ items }: { items: { href: string; text: string }[] }) {
  return (
    <section className="bg-white border border-navy-deep/10 p-6 md:p-8" aria-label="Related research">
      <div className="text-[10px] font-bold tracking-widest text-gold mb-3">RELATED RESEARCH</div>
      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-navy-deep/90">
        {items.map((i) => (
          <li key={i.href}>
            <A href={i.href}>{i.text}</A>
          </li>
        ))}
      </ul>
    </section>
  );
}

const PUBLISHED = "2026-12-04";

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

const researchPeptidesUk: GuideContent = {
  slug: "research-peptides-uk",
  title: "How to evaluate documentation from a UK research peptide supplier",
  description:
    "A laboratory guide to research peptides in the UK: what they are, how quality is documented (HPLC, mass spectrometry, COAs), storage and handling, and where to read more.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: "2026-12-05",
  noReviewer: true,
  faqs: [
    {
      question: "What are research peptides?",
      answer:
        "Synthetic peptides supplied as reference materials for in-vitro laboratory work.",
    },
    {
      question: "Are research peptides medicines?",
      answer:
        "No. Products here are not medicines and are not for human or animal use.",
    },
    {
      question: "How is peptide purity measured?",
      answer:
        "Usually by reversed-phase HPLC at 214 nm, reported as a peak-area percentage with the method stated.",
    },
    {
      question: "How is identity confirmed?",
      answer: "By mass spectrometry, comparing the observed mass with the theoretical mass.",
    },
    {
      question: "What should a certificate of analysis show?",
      answer:
        "Product name, batch number, methods, results and a way to match it to the vial.",
    },
    {
      question: "How should peptides be stored?",
      answer:
        "Cold, dry and protected from light; divide into aliquots after reconstitution.",
    },
    {
      question: "Where are Oxford Research Peptides products made?",
      answer: "UK Manufactured.",
    },
    {
      question: "Is this page a catalogue or an ordering page?",
      answer:
        "No. It is a documentation guide. The catalogue is on the Oxford Research Peptides home page.",
    },
  ],
  buildLayout: () => ({
    ...base,
    lastUpdated: "2026-12-05",
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/", text: "research peptides UK" },
          { href: "/research-peptides-uk", text: "UK research peptide supplier: ordering and dispatch" },
          { href: "/research-hub/guides/what-is-a-peptide", text: "What is a peptide?" },
          { href: "/research-hub/guides/peptide-purity-testing-explained", text: "Peptide purity testing explained" },
          { href: "/research-hub/guides/how-to-read-a-coa", text: "How to read a certificate of analysis" },
          { href: "/research-hub/guides/laboratory-reconstitution-guide", text: "Laboratory Reconstitution Guide" },
          { href: "/research-hub/guides/laboratory-storage-guide", text: "Laboratory Storage Guide" },
          { href: "/compounds", text: "Compound reference pages" },
          { href: "/shop", text: "Shop by research area" },
          { href: "/coas", text: "Certificates of analysis" },
        ]}
      />
    ),
    hero: hero(
      "RESEARCH GUIDE",
      "How to evaluate documentation from a UK research peptide supplier",
      "What research peptides are, how to read a supplier's documentation, and how that differs from placing an order. For in-vitro research only.",
    ),
    quickAnswer: (
      <QuickAnswer>
        Research peptides are short chains of amino acids, made by chemical synthesis and supplied as reference materials for laboratory work. This page explains how to evaluate a UK supplier's documentation. It is not a catalogue or an ordering page — that is on the Oxford Research Peptides home page. It does not discuss use in people or animals.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <P>
          Research peptides are short chains of amino acids, made by chemical synthesis and supplied as reference materials for laboratory work. This page explains what they are, how to evaluate a UK supplier's documentation, and how that differs from placing an order. The catalogue of{" "}
          <A href="/">research peptides UK</A>
          {" "}is on the Oxford Research Peptides home page. This guide does not discuss use in people or animals.
        </P>

        <H2>How this differs from placing an order</H2>
        <P>
          This is a laboratory reference on documentation: identity testing, purity data and certificates of analysis. It is not a shop listing. To browse or order{" "}
          <A href="/">research peptides UK</A>
          {", use the home page or the "}
          <A href="/shop">shop</A>.
          {" The sections below set out what to look for before relying on a batch in the laboratory."}
        </P>

        <H2>What is a research peptide?</H2>
        <P>
          A peptide is a chain of amino acids joined by peptide bonds. Short chains of up to a few dozen residues are typically made by solid-phase synthesis, a method introduced by Merrifield in 1963. In a laboratory context the term &quot;research peptide&quot; means a synthetic peptide supplied as a reference material for in-vitro work such as receptor-binding assays, cell-signalling readouts and analytical method development. See our primers{" "}
          <A href="/research-hub/guides/what-is-a-peptide">What is a peptide?</A> and the glossary entries for{" "}
          <A href="/research-hub/glossary/peptide">peptide</A>,{" "}
          <A href="/research-hub/glossary/lyophilised-powder">lyophilised powder</A> and{" "}
          <A href="/research-hub/glossary/receptor">receptor</A>.
        </P>

        <H2>What to check in a UK supplier's documentation</H2>
        <P>Quality questions come down to four things: is it the right molecule, how pure is it, can the batch be traced, and was it handled properly.</P>
        <OL>
          <li>
            <strong>Identity.</strong> Mass spectrometry measures the mass of the molecule so it can be compared with the theoretical value for the sequence. Electrospray ionisation, the technique that made routine mass analysis of peptides possible, was described by Fenn and colleagues in 1989.
          </li>
          <li>
            <strong>Purity.</strong> Reversed-phase HPLC separates the target peptide from synthesis-related impurities, and detection near 214 nm responds to the peptide bond. The result is a peak-area percentage that only means something when the method is stated. Oxford Research Peptides supplies its products as <strong>Purity ≥99% (HPLC Verified)</strong> and <strong>UK Manufactured</strong>.
          </li>
          <li>
            <strong>Traceability.</strong> A certificate of analysis (COA) should name the product and the batch, state the methods used and give the results. The batch number on the vial should match the certificate. Good manufacturing guidance describes the content expected of a certificate for this reason. See{" "}
            <A href="/research-hub/guides/how-to-read-a-coa">How to read a COA</A> and our{" "}
            <A href="/coas">certificates of analysis</A>.
          </li>
          <li>
            <strong>Handling.</strong> Even a high-purity peptide can degrade or be lost if stored or handled poorly.
          </li>
        </OL>

        <H2>Storage and handling in brief</H2>
        <UL>
          <li>Lyophilised peptides are normally stored cold (−20 °C is common), dry and away from light.</li>
          <li>Allow a sealed vial to reach room temperature before opening to avoid condensation.</li>
          <li>Divide reconstituted material into single-use aliquots and label them; repeated freeze-thaw is a recognised source of degradation.</li>
          <li>Use low-binding plasticware; peptides at low concentration are lost to surfaces.</li>
        </UL>
        <P>
          Full method notes:{" "}
          <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A> and{" "}
          <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>.
        </P>

        <H2>Compound references</H2>
        <P>Each reference page covers identity, receptor pharmacology as described in the literature, handling and analytical testing, with citations.</P>
        <UL>
          <li>
            Incretin-class receptor ligands:{" "}
            <A href="/compounds/retatrutide">Retatrutide</A>,{" "}
            <A href="/compounds/tirzepatide">Tirzepatide</A>,{" "}
            <A href="/compounds/semaglutide">Semaglutide</A>.
          </li>
          <li>
            Tissue-response and cell-migration research:{" "}
            <A href="/compounds/bpc-157">BPC-157</A>,{" "}
            <A href="/research-hub/guides/what-is-tb-500">TB-500 guide</A>,{" "}
            <A href="/research-hub/guides/what-is-ghk-cu">GHK-Cu guide</A>.
          </li>
          <li>
            Mitochondrial and redox research:{" "}
            <A href="/research-hub/guides/what-is-mots-c">MOTS-c guide</A>.
          </li>
          <li>
            Other receptor-ligand profiles:{" "}
            <A href="/compounds/gonadorelin">Gonadorelin</A>,{" "}
            <A href="/compounds/vip">VIP</A>,{" "}
            <A href="/compounds/thymosin-alpha-1">Thymosin Alpha-1</A>,{" "}
            <A href="/compounds/eloralintide">Eloralintide</A>,{" "}
            <A href="/compounds/ghrp-2">GHRP-2</A>,{" "}
            <A href="/compounds/igf-lr3">IGF-1 LR3</A>.
          </li>
        </UL>
        <P>
          Browse the <A href="/">UK research peptides catalogue</A> by research area on the <A href="/shop">shop page</A>, including{" "}
          <A href="/shop/neuropeptide-research">Neuropeptide Research</A>,{" "}
          <A href="/shop/mitochondrial-research">Mitochondrial Research</A>,{" "}
          <A href="/shop/copper-peptides-bioregulators">Copper Peptides and Bioregulators</A>,{" "}
          <A href="/shop/research-blends">Research Blends</A> and{" "}
          <A href="/shop/reconstitution-diluents">Reconstitution Diluents</A>.
        </P>

        <H2>Frequently asked questions</H2>
        <P>
          <strong>What are research peptides?</strong> Synthetic peptides supplied as reference materials for in-vitro laboratory work.
        </P>
        <P>
          <strong>Are research peptides medicines?</strong> No. Products here are not medicines and are not for human or animal use.
        </P>
        <P>
          <strong>How is peptide purity measured?</strong> Usually by reversed-phase HPLC at 214 nm, reported as a peak-area percentage with the method stated.
        </P>
        <P>
          <strong>How is identity confirmed?</strong> By mass spectrometry, comparing the observed mass with the theoretical mass.
        </P>
        <P>
          <strong>What should a certificate of analysis show?</strong> Product name, batch number, methods, results and a way to match it to the vial.
        </P>
        <P>
          <strong>How should peptides be stored?</strong> Cold, dry and protected from light; divide into aliquots after reconstitution.
        </P>
        <P>
          <strong>Where are Oxford Research Peptides products made?</strong> UK Manufactured.
        </P>
        <P>
          <strong>Is this page a catalogue or an ordering page?</strong> No. It is a documentation guide. The catalogue of{" "}
          <A href="/">research peptides UK</A>
          {" "}is on the home page.
        </P>

        <H2>References</H2>
        <OL>
          <li>
            Merrifield RB. Solid phase peptide synthesis. I. The synthesis of a tetrapeptide. Journal of the American Chemical Society. 1963;85(14):2149-2154. DOI:{" "}
            <A href="https://doi.org/10.1021/ja00897a025" external>10.1021/ja00897a025</A>.
          </li>
          <li>
            Fenn JB, Mann M, Meng CK, Wong SF, Whitehouse CM. Electrospray ionization for mass spectrometry of large biomolecules. Science. 1989;246(4926):64-71. DOI:{" "}
            <A href="https://doi.org/10.1126/science.2675315" external>10.1126/science.2675315</A>. PMID:{" "}
            <A href="https://pubmed.ncbi.nlm.nih.gov/2675315/" external>2675315</A>.
          </li>
          <li>
            Mant CT, Chen Y, Yan Z, et al. HPLC analysis and purification of peptides. Methods in Molecular Biology. 2007;386:3-55. DOI:{" "}
            <A href="https://doi.org/10.1007/978-1-59745-430-8_1" external>10.1007/978-1-59745-430-8_1</A>. PMID:{" "}
            <A href="https://pubmed.ncbi.nlm.nih.gov/18604941/" external>18604941</A>.
          </li>
          <li>
            International Council for Harmonisation. ICH Q7 Good manufacturing practice guide for active pharmaceutical ingredients, section 11.4 (certificates of analysis).{" "}
            <A href="https://database.ich.org/sites/default/files/Q7%20Guideline.pdf" external>ICH Q7 guideline (PDF)</A>.
          </li>
          <li>
            Manning MC, Chou DK, Murphy BM, Payne RW, Katayama DS. Stability of protein pharmaceuticals: an update. Pharmaceutical Research. 2010;27(4):544-575. DOI:{" "}
            <A href="https://doi.org/10.1007/s11095-009-0045-6" external>10.1007/s11095-009-0045-6</A>. PMID:{" "}
            <A href="https://pubmed.ncbi.nlm.nih.gov/20143256/" external>20143256</A>.
          </li>
          <li>
            Goebel-Stengel M, Stengel A, Taché Y, Reeve JR. The importance of using the optimal plasticware and glassware in studies involving peptides. Analytical Biochemistry. 2011;414(1):38-46. DOI:{" "}
            <A href="https://doi.org/10.1016/j.ab.2011.02.009" external>10.1016/j.ab.2011.02.009</A>. PMID:{" "}
            <A href="https://pubmed.ncbi.nlm.nih.gov/21315060/" external>21315060</A>.
          </li>
        </OL>

        <H2>Research use only</H2>
        <P>
          All materials referenced are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis, or therapeutic use. Not for human or veterinary use, and not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const whatIsBpc157: GuideContent = {
  slug: "what-is-bpc-157",
  title: "What is BPC-157?",
  description:
    "A plain-English research primer on BPC-157: sequence, origin, what the laboratory literature reports, evidence limits and handling. Laboratory research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: [
    {
      question: "What does BPC-157 stand for?",
      answer: "\"Body protection compound\", a name used in the literature.",
    },
    {
      question: "How many amino acids does it have?",
      answer: "Fifteen.",
    },
    {
      question: "Is it a medicine?",
      answer: "No. It is a laboratory reference material.",
    },
    {
      question: "Can I see a certificate of analysis?",
      answer: "Yes, on the COA page, matched by batch number.",
    },
  ],
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/compounds/bpc-157", text: "BPC-157 compound profile" },
          { href: "/research-hub/guides/bpc-157-mechanism-of-action", text: "BPC-157 mechanism of action" },
          { href: "/research-hub/guides/bpc-157-faq", text: "BPC-157 FAQ" },
          { href: "/products/bpc-157", text: "BPC-157 product" },
          { href: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
          { href: "/", text: "research peptides UK" },
        ]}
      />
    ),
    hero: hero(
      "RESEARCH PRIMER",
      "What is BPC-157?",
      "A short laboratory primer on the synthetic pentadecapeptide BPC-157: sequence, what the published literature reports, evidence limits and handling. Research use only.",
    ),
    quickAnswer: (
      <QuickAnswer>
        BPC-157 is a synthetic peptide of 15 amino acids. Its sequence is GEPPPGKPADDAGLV, and its molecular weight is about 1419. Oxford Research Peptides supplies it as a laboratory reference material only. It is not a medicine and is not for human or animal use.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <P>
          BPC-157 is a synthetic peptide of 15 amino acids. Its sequence is GEPPPGKPADDAGLV, and its molecular weight is about 1419. The name stands for &quot;body protection compound&quot;, a label used in the published literature for a peptide described as derived from human gastric juice. The material used in the laboratory is made by chemical synthesis.
        </P>

        <H2>In one paragraph</H2>
        <P>
          In laboratories, BPC-157 is studied in cultured-cell and rodent systems, mostly in work on cell migration, cell growth, blood-vessel-related signalling and the nitric-oxide system. The reports come mainly from a small number of research groups, and the mechanism is not fully settled. Oxford Research Peptides supplies it as a laboratory reference material only, listed with the other <A href="/">research peptides UK</A> compounds.
        </P>

        <H2>Key facts</H2>
        <UL>
          <li>Type: synthetic pentadecapeptide (15 residues)</li>
          <li>Sequence: GEPPPGKPADDAGLV</li>
          <li>Formula (PubChem): C62H98N16O22</li>
          <li>Average molecular weight: about 1419.5</li>
          <li>Form supplied: lyophilised powder</li>
          <li>Quality: Purity ≥99% (HPLC Verified), UK Manufactured</li>
          <li>Use: laboratory research only</li>
        </UL>

        <H2>What researchers measure</H2>
        <UL>
          <li>
            Cell-based readouts: migration, proliferation and survival assays in cultured cells, and gene or protein expression changes (for example growth hormone receptor expression in tendon fibroblasts).
          </li>
          <li>
            Signalling readouts: VEGFR2-related signalling and nitric-oxide pathways, covered in{" "}
            <A href="/research-hub/guides/bpc-157-mechanism-of-action">BPC-157 mechanism of action</A>.
          </li>
          <li>
            Analytical work: HPLC and mass-spectrometry method development, because the peptide is short and has a well-defined sequence mass.
          </li>
        </UL>

        <H2>What the evidence does and does not show</H2>
        <P>
          A 2025 literature review summarises the preclinical reports and states that sufficient clinical studies are lacking. This page does not claim that BPC-157 is safe or effective for any purpose in people or animals, and none of the information here should be used that way.
        </P>

        <H2>Handling in the laboratory</H2>
        <P>
          Store lyophilised material at −20 °C, desiccated and protected from light; let the vial reach room temperature before opening; prepare single-use aliquots. Full method notes are in the{" "}
          <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A> and{" "}
          <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>.
        </P>

        <H2>Frequently asked questions</H2>
        <P>
          <strong>What does BPC-157 stand for?</strong> &quot;Body protection compound&quot;, a name used in the literature.
        </P>
        <P>
          <strong>How many amino acids does it have?</strong> Fifteen.
        </P>
        <P>
          <strong>Is it a medicine?</strong> No. It is a laboratory reference material.
        </P>
        <P>
          <strong>Where can I read the technical profile?</strong>{" "}
          <A href="/compounds/bpc-157">BPC-157 compound profile</A> and{" "}
          <A href="/research-hub/guides/bpc-157-faq">BPC-157 FAQ</A>.
        </P>
        <P>
          <strong>Can I see a certificate of analysis?</strong> Yes, on the <A href="/coas">COA page</A>, matched by batch number.
        </P>

        <H2>References</H2>
        <OL>
          <li>
            Staresinic M, Sebecic B, Patrlj L, et al. Journal of Orthopaedic Research. 2003;21(6):976-983. DOI:{" "}
            <A href="https://doi.org/10.1016/S0736-0266(03)00110-4" external>10.1016/S0736-0266(03)00110-4</A>. PMID:{" "}
            <A href="https://pubmed.ncbi.nlm.nih.gov/14554208/" external>14554208</A>.
          </li>
          <li>
            Józwiak M, Bauer M, Kamysz W, Kleczkowska P. Pharmaceuticals (Basel). 2025;18(2):185. DOI:{" "}
            <A href="https://doi.org/10.3390/ph18020185" external>10.3390/ph18020185</A>. PMID:{" "}
            <A href="https://pubmed.ncbi.nlm.nih.gov/40005999/" external>40005999</A>.
          </li>
          <li>
            Chang CH, Tsai WC, Hsu YH, Pang JH. Pentadecapeptide BPC 157 enhances the growth hormone receptor expression in tendon fibroblasts. Molecules. 2014;19(11):19066-19077. DOI:{" "}
            <A href="https://doi.org/10.3390/molecules191119066" external>10.3390/molecules191119066</A>. PMID:{" "}
            <A href="https://pubmed.ncbi.nlm.nih.gov/25415472/" external>25415472</A>.
          </li>
          <li>
            Manning MC, Chou DK, Murphy BM, Payne RW, Katayama DS. Stability of protein pharmaceuticals: an update. Pharmaceutical Research. 2010;27(4):544-575. DOI:{" "}
            <A href="https://doi.org/10.1007/s11095-009-0045-6" external>10.1007/s11095-009-0045-6</A>. PMID:{" "}
            <A href="https://pubmed.ncbi.nlm.nih.gov/20143256/" external>20143256</A>.
          </li>
        </OL>

        <H2>Research use only</H2>
        <P>
          All materials referenced are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis, or therapeutic use. Not for human or veterinary use, and not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

export const contentExpansionRegistry: readonly GuideContent[] = [researchPeptidesUk, whatIsBpc157];
