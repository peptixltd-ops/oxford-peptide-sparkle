// @ts-nocheck -- same convention as the other content clusters
/**
 * Eight short "What is X?" research primers (tesamorelin, ipamorelin, CJC-1295, GHRP-2, gonadorelin,
 * thymosin alpha-1, Selank, SS-31), published 5 Dec 2026. Research use only.
 * No named authors or reviewers are claimed (noReviewer): these pages are published by Oxford Research Peptides.
 * FAQ text below is rendered visibly on each page and is also the source of its FAQPage markup.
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
function Faq({ items }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div className="space-y-4">
      {items.map((f) => (
        <div key={f.question}>
          <h3 className="font-display text-lg font-medium text-navy-deep">{f.question}</h3>
          <P>{f.answer}</P>
        </div>
      ))}
    </div>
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

const PUBLISHED = "2026-12-05";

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

const tesamorelinFaqs = [
  { question: "What is tesamorelin?", answer: "A synthetic 44-amino-acid analogue of human growth hormone-releasing hormone, with an N-terminal trans-3-hexenoyl group, supplied here as a lyophilised research peptide." },
  { question: "Which receptor does it act on in the literature?", answer: "GHRH and its analogues act at the GHRH receptor, a class B G protein-coupled receptor that raises intracellular cAMP in receptor-expressing cells." },
  { question: "How does it differ from ipamorelin?", answer: "Tesamorelin is a 44-residue GHRH analogue. Ipamorelin is a five-residue ghrelin-receptor agonist. They are studied at different receptors." },
  { question: "Is it for human use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const tesamorelin: GuideContent = {
  slug: "what-is-tesamorelin",
  title: "What is Tesamorelin?",
  description: "Tesamorelin is a 44-amino-acid synthetic GHRH analogue with an N-terminal hexenoyl group, used in GHRH-receptor assays. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: tesamorelinFaqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/tesamorelin", text: "Tesamorelin product page" },
          { href: "/products/tesamorelin-ipamorelin", text: "Tesamorelin / Ipamorelin blend product page" },
          { href: "/research-hub/guides/what-is-ipamorelin", text: "What is Ipamorelin?" },
          { href: "/research-hub/guides/what-is-cjc-1295", text: "What is CJC-1295?" },
          { href: "/research-hub/guides/research-peptides-uk", text: "Research Peptides UK: A Laboratory Guide" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is Tesamorelin?", "A short, literature-based introduction to tesamorelin, a synthetic analogue of growth hormone-releasing hormone, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        Tesamorelin is a synthetic 44-amino-acid analogue of human growth hormone-releasing hormone (GHRH) with a trans-3-hexenoyl group on its N-terminal tyrosine. In the laboratory it is a reference ligand for the GHRH receptor, a class B G protein-coupled receptor, in receptor-binding and cAMP assays. This page is a short orientation to the literature, not a product claim. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: GHRH analogue (44 residues, C-terminal amide, N-terminal trans-3-hexenoyl group)</li>
          <li>Also written as: TH9507</li>
          <li>Molecular formula: C221H366N72O67S; molecular weight about 5136 g/mol; CAS 218949-48-5</li>
          <li>Format: lyophilised solid</li>
        </UL>
        <H2>What it is</H2>
        <P>
          Tesamorelin follows the full 44-residue sequence of human GHRH, amidated at the C-terminus, with a trans-3-hexenoyl group acylating the N-terminal tyrosine. That acyl group is the structural feature that distinguishes it from the native hormone.
        </P>
        <P>
          It is classed as a GHRH analogue. The identifiers above are taken from the PubChem record for tesamorelin.
        </P>
        <H2>Research context</H2>
        <P>
          The GHRH receptor was cloned in the early 1990s. In human kidney 293 cells expressing the human receptor, membrane fractions bound GHRH with high affinity and specificity, and GHRH increased intracellular cAMP [1]. Receptor-binding, cAMP-accumulation and growth hormone release assays in cultured anterior pituitary cells are the usual settings in which GHRH analogues are compared.
        </P>
        <P>
          Assay concentrations, cell systems and endpoints should be taken from the methods of the papers being followed, not from this page. This page does not summarise clinical or animal studies and does not describe use in people or animals.
        </P>
        <H2>Identity and analysis</H2>
        <P>
          Reference material of this kind is typically characterised by reversed-phase HPLC for purity and by mass spectrometry for identity. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What is HPLC purity analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass spectrometry for peptide identity</A>. At about 5136 Da the peptide is detected by mass spectrometry as multiply charged ions. The sequence contains tyrosine and phenylalanine but no tryptophan, so absorbance at 214 nm, the peptide-bond wavelength, is the practical choice for HPLC detection. The acyl group on the N-terminus means the intact mass, not a free-amine assay, is the useful identity check. Lot-specific results belong in the certificate of analysis supplied with the batch, not on this page.
        </P>
        <H2>Laboratory handling and storage</H2>
        <P>
          Tesamorelin is supplied as a lyophilised solid. In general laboratory practice such material is kept dry, cold and away from light, and the sealed vial is allowed to reach room temperature before opening so moisture does not condense on the solid. Storage conditions and shelf life should follow the documentation supplied with the batch.
        </P>
        <P>
          For general method, see the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>, the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>, and <A href="/research-hub/guides/handling-lyophilised-peptide-vials">handling a lyophilised peptide vial</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured. Purity describes the solid in the vial, not the solution, and batch-specific data belongs in the certificate of analysis.
        </P>
        <H2>Frequently asked questions</H2>
        <Faq items={tesamorelinFaqs} />
        <H2>References</H2>
        <OL>
          <li>Mayo KE. Molecular cloning and expression of a pituitary-specific receptor for growth hormone-releasing hormone. Mol Endocrinol. 1992;6(10):1734–1744. DOI: <A href="https://doi.org/10.1210/mend.6.10.1333056" external>10.1210/mend.6.10.1333056</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/1333056/" external>1333056</A>.</li>
          <li>PubChem record for tesamorelin, CID <A href="https://pubchem.ncbi.nlm.nih.gov/compound/16137828" external>16137828</A> (formula, weight, CAS).</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const ipamorelinFaqs = [
  { question: "What is ipamorelin?", answer: "A synthetic pentapeptide, Aib-His-D-2-Nal-D-Phe-Lys-NH2, that acts as a ghrelin-receptor (growth hormone secretagogue receptor) agonist in the published literature." },
  { question: "What does the name Aib mean?", answer: "Aib is α-aminoisobutyric acid, a non-proteinogenic amino acid at the N-terminus of the sequence." },
  { question: "How does it differ from tesamorelin and CJC-1295?", answer: "Tesamorelin and CJC-1295 are GHRH analogues acting at the GHRH receptor. Ipamorelin acts at the ghrelin receptor, a different receptor." },
  { question: "Is it for human use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const ipamorelin: GuideContent = {
  slug: "what-is-ipamorelin",
  title: "What is Ipamorelin?",
  description: "Ipamorelin is a synthetic pentapeptide ghrelin-receptor agonist studied in pituitary-cell growth hormone release assays. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: ipamorelinFaqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/ipamorelin", text: "Ipamorelin product page" },
          { href: "/products/cjc-1295-ipamorelin", text: "CJC-1295 / Ipamorelin blend product page" },
          { href: "/products/tesamorelin-ipamorelin", text: "Tesamorelin / Ipamorelin blend product page" },
          { href: "/research-hub/guides/what-is-tesamorelin", text: "What is Tesamorelin?" },
          { href: "/research-hub/guides/what-is-cjc-1295", text: "What is CJC-1295?" },
          { href: "/research-hub/guides/what-is-ghrp-2", text: "What is GHRP-2?" },
          { href: "/research-hub/guides/research-peptides-uk", text: "Research Peptides UK: A Laboratory Guide" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is Ipamorelin?", "A short, literature-based introduction to ipamorelin, a synthetic pentapeptide ghrelin-receptor agonist, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        Ipamorelin is a synthetic pentapeptide (Aib-His-D-2-Nal-D-Phe-Lys-NH2) that acts as an agonist at the growth hormone secretagogue receptor, also called the ghrelin receptor. It was described in 1998 and is studied in cultured pituitary-cell and receptor assays. This page summarises that literature at the assay level. It is not a product claim, and the material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: synthetic pentapeptide amide, growth hormone secretagogue receptor (GHS-R1a) agonist</li>
          <li>Sequence: Aib-His-D-2-Nal-D-Phe-Lys-NH2 (Aib = α-aminoisobutyric acid; 2-Nal = 3-(2-naphthyl)alanine)</li>
          <li>Also written as: NNC 26-0161</li>
          <li>Molecular formula: C38H49N9O5; molecular weight about 711.9 g/mol; CAS 170851-70-4</li>
        </UL>
        <H2>What it is</H2>
        <P>
          Ipamorelin has five residues, two of them D-configured and two non-proteinogenic (Aib and 2-naphthylalanine), and a C-terminal amide. It was identified in a chemistry programme as a compound lacking the central Ala-Trp dipeptide of growth hormone-releasing peptide-1 (GHRP-1) [1].
        </P>
        <P>
          It belongs to the family of synthetic growth hormone secretagogues that act at the ghrelin receptor, a G protein-coupled receptor identified in pituitary and hypothalamus [2].
        </P>
        <H2>Research context</H2>
        <P>
          In the in-vitro part of the original description, ipamorelin released growth hormone from primary rat pituitary cells with a potency and efficacy similar to GHRP-6 (EC50 1.3 nM, Emax 85%, against 2.2 nM and 100% for GHRP-6). Profiling with GHRP and GHRH antagonists indicated that it acts through a GHRP-like receptor [1].
        </P>
        <P>
          Assay conditions should be taken from the methods of the papers being followed. This page does not summarise animal or clinical studies and does not describe use in people or animals.
        </P>
        <H2>Identity and analysis</H2>
        <P>
          Reference material of this kind is typically characterised by reversed-phase HPLC for purity and by mass spectrometry for identity. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What is HPLC purity analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass spectrometry for peptide identity</A>. At about 712 Da the peptide can be seen as singly or doubly charged ions. Its naphthylalanine and phenylalanine residues absorb strongly in the ultraviolet, in addition to the peptide bond near 214 nm. Because it contains non-proteinogenic residues and a C-terminal amide, mass identity is the most direct way to confirm the sequence. Lot-specific results belong in the certificate of analysis supplied with the batch, not on this page.
        </P>
        <H2>Laboratory handling and storage</H2>
        <P>
          Ipamorelin is supplied as a lyophilised solid. In general laboratory practice such material is kept dry, cold and away from light, and the sealed vial is allowed to reach room temperature before opening so moisture does not condense on the solid. Storage conditions and shelf life should follow the documentation supplied with the batch.
        </P>
        <P>
          For general method, see the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>, the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>, and <A href="/research-hub/guides/handling-lyophilised-peptide-vials">handling a lyophilised peptide vial</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured. Purity describes the solid in the vial, not the solution, and batch-specific data belongs in the certificate of analysis.
        </P>
        <H2>Frequently asked questions</H2>
        <Faq items={ipamorelinFaqs} />
        <H2>References</H2>
        <OL>
          <li>Raun K, Hansen BS, Johansen NL, Thøgersen H, Madsen K, Ankersen M, Andersen PH. Ipamorelin, the first selective growth hormone secretagogue. Eur J Endocrinol. 1998;139(5):552–561. DOI: <A href="https://doi.org/10.1530/eje.0.1390552" external>10.1530/eje.0.1390552</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/9849822/" external>9849822</A>.</li>
          <li>Howard AD, Feighner SD, Cully DF, et al. A receptor in pituitary and hypothalamus that functions in growth hormone release. Science. 1996;273(5277):974–977. DOI: <A href="https://doi.org/10.1126/science.273.5277.974" external>10.1126/science.273.5277.974</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/8688086/" external>8688086</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const cjc1295Faqs = [
  { question: "What is CJC-1295?", answer: "A modified analogue of the first 29 residues of human growth hormone-releasing factor. The name covers a form with an albumin-binding group (DAC) and a form without." },
  { question: "What does No DAC mean?", answer: "DAC stands for drug affinity complex, the maleimide-based group that binds albumin. CJC-1295 No DAC lacks it and is also called modified GRF(1-29)." },
  { question: "Which form does the catalogue list?", answer: "CJC-1295 No DAC, supplied alone and in a blend with ipamorelin. See the linked product pages." },
  { question: "Is it for human use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const cjc1295: GuideContent = {
  slug: "what-is-cjc-1295",
  title: "What is CJC-1295?",
  description: "CJC-1295 No DAC is a modified GRF(1-29) GHRH analogue used in GHRH-receptor and pituitary-cell assays. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: cjc1295Faqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/cjc-1295-no-dac", text: "CJC-1295 No DAC product page" },
          { href: "/products/cjc-1295-ipamorelin", text: "CJC-1295 / Ipamorelin blend product page" },
          { href: "/research-hub/guides/what-is-ipamorelin", text: "What is Ipamorelin?" },
          { href: "/research-hub/guides/what-is-tesamorelin", text: "What is Tesamorelin?" },
          { href: "/research-hub/guides/research-peptides-uk", text: "Research Peptides UK: A Laboratory Guide" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is CJC-1295?", "A short, literature-based introduction to CJC-1295, a modified fragment of growth hormone-releasing factor, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        CJC-1295 is the name given to a modified version of the first 29 residues of human growth hormone-releasing factor, hGRF(1-29). The name is used for two forms: one with a maleimide-based albumin-binding group (DAC) and one without. The catalogue item is CJC-1295 No DAC, also called modified GRF(1-29). This page is a short orientation to the literature, not a product claim. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: GHRH analogue, a tetrasubstituted hGRF(1-29) fragment with a C-terminal amide</li>
          <li>Substitutions relative to native hGRF(1-29): D-Ala at position 2, Gln at 8, Ala at 15, Leu at 27</li>
          <li>Catalogue form: CJC-1295 No DAC. Molecular formula C152H252N44O42; molecular weight about 3367.9 g/mol; CAS 863288-34-0</li>
          <li>Format: lyophilised solid</li>
        </UL>
        <H2>What it is</H2>
        <P>
          Native GHRH has 44 residues, and its first 29 carry the activity most often studied. CJC-1295 No DAC keeps that 29-residue fragment but changes four positions, as listed above, and is amidated at the C-terminus.
        </P>
        <P>
          The DAC form adds an N-epsilon-3-maleimidopropionamide derivative of lysine at the C-terminus. That reactive group lets the peptide bind the free thiol on serum albumin, and it is the main difference between the two forms [1]. The identifiers above are for the No DAC form and are taken from PubChem.
        </P>
        <H2>Research context</H2>
        <P>
          In a study of three maleimido derivatives of hGRF(1-29), albumin conjugates showed enhanced in-vitro stability against dipeptidyl peptidase IV and were active in a growth hormone secretion assay in cultured rat anterior pituitary cells. CJC-1295, the DAC form, was identified as the lead analogue in that work [1].
        </P>
        <P>
          Which form a given paper used matters when comparing results. This page does not summarise animal or clinical studies and does not describe use in people or animals.
        </P>
        <H2>Identity and analysis</H2>
        <P>
          Reference material of this kind is typically characterised by reversed-phase HPLC for purity and by mass spectrometry for identity. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What is HPLC purity analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass spectrometry for peptide identity</A>. The No DAC form is about 3368 Da, while the DAC form is about 3647 Da (PubChem), so identity data should confirm which form is in the vial. Both give multiply charged ions. The sequence contains two tyrosines and a phenylalanine but no tryptophan, so detection near 214 nm is the practical HPLC choice. Lot-specific results belong in the certificate of analysis supplied with the batch, not on this page.
        </P>
        <H2>Laboratory handling and storage</H2>
        <P>
          CJC-1295 is supplied as a lyophilised solid. In general laboratory practice such material is kept dry, cold and away from light, and the sealed vial is allowed to reach room temperature before opening so moisture does not condense on the solid. Storage conditions and shelf life should follow the documentation supplied with the batch.
        </P>
        <P>
          For general method, see the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>, the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>, and <A href="/research-hub/guides/handling-lyophilised-peptide-vials">handling a lyophilised peptide vial</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured. Purity describes the solid in the vial, not the solution, and batch-specific data belongs in the certificate of analysis.
        </P>
        <H2>Frequently asked questions</H2>
        <Faq items={cjc1295Faqs} />
        <H2>References</H2>
        <OL>
          <li>Jetté L, Léger R, Thibaudeau K, Benquet C, Robitaille M, Pellerin I, Paradis V, van Wyk P, Pham K, Bridon DP. Human growth hormone-releasing factor (hGRF)1-29-albumin bioconjugates activate the GRF receptor on the anterior pituitary in rats: identification of CJC-1295 as a long-lasting GRF analog. Endocrinology. 2005;146(7):3052–3058. DOI: <A href="https://doi.org/10.1210/en.2004-1286" external>10.1210/en.2004-1286</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/15817669/" external>15817669</A>.</li>
          <li>PubChem record for the No DAC form, CID <A href="https://pubchem.ncbi.nlm.nih.gov/compound/56841945" external>56841945</A> (formula, weight, CAS).</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const ghrp2Faqs = [
  { question: "What is GHRP-2?", answer: "A synthetic hexapeptide amide, D-Ala-D-2-Nal-Ala-Trp-D-Phe-Lys-NH2, that acts as a ghrelin-receptor agonist in the published literature." },
  { question: "What receptor does it act on?", answer: "The growth hormone secretagogue receptor (GHS-R1a), also called the ghrelin receptor, a class A G protein-coupled receptor." },
  { question: "Where can I read the full reference?", answer: "The GHRP-2 compound profile covers identity, receptor pharmacology and in-vitro applications in more detail." },
  { question: "Is it for human use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const ghrp2: GuideContent = {
  slug: "what-is-ghrp-2",
  title: "What is GHRP-2?",
  description: "GHRP-2 is a synthetic hexapeptide ghrelin-receptor agonist studied in pituitary-cell and receptor assays. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: ghrp2Faqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/ghrp-2", text: "GHRP-2 product page" },
          { href: "/compounds/ghrp-2", text: "GHRP-2 compound profile" },
          { href: "/research-hub/guides/what-is-ipamorelin", text: "What is Ipamorelin?" },
          { href: "/research-hub/guides/research-peptides-uk", text: "Research Peptides UK: A Laboratory Guide" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is GHRP-2?", "A short, literature-based introduction to GHRP-2, a synthetic hexapeptide ghrelin-receptor agonist, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        GHRP-2 (growth hormone-releasing peptide-2) is a synthetic, C-terminally amidated hexapeptide that acts as an agonist at the growth hormone secretagogue receptor, the ghrelin receptor. It is studied in cultured pituitary-cell and receptor-pharmacology assays. This page is a short primer. The fuller reference is the GHRP-2 compound profile. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: synthetic hexapeptide amide, ghrelin-receptor (GHS-R1a) agonist</li>
          <li>Sequence: D-Ala-D-2-Nal-Ala-Trp-D-Phe-Lys-NH2 (2-Nal = 3-(2-naphthyl)alanine)</li>
          <li>Also written as: KP-102</li>
          <li>Molecular formula: C45H55N9O6; molecular weight about 818.0 g/mol; CAS 158861-67-7</li>
        </UL>
        <H2>What it is</H2>
        <P>
          GHRP-2 has six residues, three of them D-configured and one non-proteinogenic, and belongs to the growth hormone-releasing peptide family of synthetic secretagogues. The receptor these peptides act on was identified in pituitary and hypothalamus in 1996 [1], and ghrelin was later isolated as its natural ligand [2].
        </P>
        <P>
          The ghrelin receptor is a class A G protein-coupled receptor that couples through Gq.
        </P>
        <H2>Research context</H2>
        <P>
          In ovine somatotroph cultures, GHRP-2 increased intracellular cAMP and growth hormone release in a dose-dependent manner [3]. Separately, GHRP-2 directly stimulated growth hormone secretion from cultured rat anterior pituitary cells [4].
        </P>
        <P>
          Assay conditions should be taken from the methods of the papers being followed. This page does not summarise animal or clinical studies and does not describe use in people or animals.
        </P>
        <H2>Identity and analysis</H2>
        <P>
          Reference material of this kind is typically characterised by reversed-phase HPLC for purity and by mass spectrometry for identity. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What is HPLC purity analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass spectrometry for peptide identity</A>. At about 818 Da the peptide can be seen as singly or doubly charged ions. Its tryptophan and naphthylalanine residues absorb near 280 nm as well as at the peptide-bond wavelength of 214 nm. The D-configured residues are not distinguished from L-residues by mass alone, so identity data is read together with retention behaviour. Lot-specific results belong in the certificate of analysis supplied with the batch, not on this page.
        </P>
        <H2>Laboratory handling and storage</H2>
        <P>
          GHRP-2 is supplied as a lyophilised solid. In general laboratory practice such material is kept dry, cold and away from light, and the sealed vial is allowed to reach room temperature before opening so moisture does not condense on the solid. Storage conditions and shelf life should follow the documentation supplied with the batch.
        </P>
        <P>
          For general method, see the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>, the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>, and <A href="/research-hub/guides/handling-lyophilised-peptide-vials">handling a lyophilised peptide vial</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured. Purity describes the solid in the vial, not the solution, and batch-specific data belongs in the certificate of analysis.
        </P>
        <H2>Frequently asked questions</H2>
        <Faq items={ghrp2Faqs} />
        <H2>References</H2>
        <OL>
          <li>Howard AD, Feighner SD, Cully DF, et al. A receptor in pituitary and hypothalamus that functions in growth hormone release. Science. 1996;273(5277):974–977. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/8688086/" external>8688086</A>.</li>
          <li>Kojima M, Hosoda H, Date Y, et al. Ghrelin is a growth-hormone-releasing acylated peptide from stomach. Nature. 1999;402(6762):656–660. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/10604470/" external>10604470</A>.</li>
          <li>Wu D, Chen C, Zhang J, et al. The effects of GH-releasing peptide-6 (GHRP-6) and GHRP-2 on intracellular adenosine 3′,5′-monophosphate (cAMP) levels and GH secretion in ovine and rat somatotrophs. J Endocrinol. 1996;148(2):197–205. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/8699133/" external>8699133</A>.</li>
          <li>Doi N, Hirotani C, Ukai K, et al. Pharmacological characteristics of KP-102 (GHRP-2), a potent growth hormone-releasing peptide. Arzneimittelforschung. 2004;54(12):857–867. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/15646370/" external>15646370</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const gonadorelinFaqs = [
  { question: "What is gonadorelin?", answer: "The synthetic decapeptide that has the sequence of gonadotropin-releasing hormone (GnRH-I), supplied here as a lyophilised research peptide." },
  { question: "What receptor is used in assays?", answer: "The type I GnRH receptor, a class A G protein-coupled receptor that couples mainly through Gq/G11 in pituitary gonadotrope cells." },
  { question: "Where can I read the full reference?", answer: "The gonadorelin compound profile covers identity, receptor pharmacology and in-vitro applications in more detail." },
  { question: "Is it for human use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const gonadorelin: GuideContent = {
  slug: "what-is-gonadorelin",
  title: "What is Gonadorelin?",
  description: "Gonadorelin is the synthetic decapeptide with the GnRH-I sequence, studied in GnRH-receptor binding and signalling assays. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: gonadorelinFaqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/gonadorelin", text: "Gonadorelin product page" },
          { href: "/compounds/gonadorelin", text: "Gonadorelin compound profile" },
          { href: "/research-hub/guides/research-peptides-uk", text: "Research Peptides UK: A Laboratory Guide" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is Gonadorelin?", "A short, literature-based introduction to gonadorelin, the synthetic decapeptide with the sequence of gonadotropin-releasing hormone, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        Gonadorelin is the synthetic decapeptide that has the sequence of gonadotropin-releasing hormone (GnRH-I). In the laboratory it is used in receptor-binding and second-messenger assays on the type I GnRH receptor, a class A G protein-coupled receptor. This page is a short primer. The fuller reference is the gonadorelin compound profile. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: synthetic decapeptide amide with the GnRH-I sequence</li>
          <li>Sequence: pGlu-His-Trp-Ser-Tyr-Gly-Leu-Arg-Pro-Gly-NH2</li>
          <li>Also written as: GnRH-I, gonadoliberin I</li>
          <li>Molecular formula: C55H75N17O13; molecular weight about 1182.3 g/mol; CAS 33515-09-2</li>
        </UL>
        <H2>What it is</H2>
        <P>
          Gonadorelin is ten residues long, with an N-terminal pyroglutamic acid and a C-terminal amide, so it has no free amino or carboxyl terminus. That matters when choosing analytical methods.
        </P>
        <P>
          The sequence of the porcine hormone was proposed by Matsuo and colleagues in 1971 [1], and the name gonadorelin is the nonproprietary name for the matching synthetic peptide.
        </P>
        <H2>Research context</H2>
        <P>
          The type I GnRH receptor is unusual among G protein-coupled receptors because it lacks a cytoplasmic carboxy-terminal tail. In membranes from COS-1 cells expressing the cloned human receptor, GnRH agonists and an antagonist displaced a radiolabelled agonist with nanomolar dissociation constants. In the same cells GnRH increased phosphoinositide turnover, with an EC50 of about 3 nM [2].
        </P>
        <P>
          Assay conditions should be taken from the methods of the papers being followed. This page does not summarise animal or clinical studies and does not describe use in people or animals.
        </P>
        <H2>Identity and analysis</H2>
        <P>
          Reference material of this kind is typically characterised by reversed-phase HPLC for purity and by mass spectrometry for identity. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What is HPLC purity analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass spectrometry for peptide identity</A>. The calculated monoisotopic [M+H]+ ion is about 1182.6 and the doubly charged ion about 591.8. Tryptophan and tyrosine absorb near 280 nm in addition to the peptide bond near 214 nm. Because both termini are blocked, by pyroglutamate and by the amide, sequencing methods that need a free N-terminus do not apply. Lot-specific results belong in the certificate of analysis supplied with the batch, not on this page.
        </P>
        <H2>Laboratory handling and storage</H2>
        <P>
          Gonadorelin is supplied as a lyophilised solid. In general laboratory practice such material is kept dry, cold and away from light, and the sealed vial is allowed to reach room temperature before opening so moisture does not condense on the solid. Storage conditions and shelf life should follow the documentation supplied with the batch.
        </P>
        <P>
          For general method, see the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>, the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>, and <A href="/research-hub/guides/handling-lyophilised-peptide-vials">handling a lyophilised peptide vial</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured. Purity describes the solid in the vial, not the solution, and batch-specific data belongs in the certificate of analysis.
        </P>
        <H2>Frequently asked questions</H2>
        <Faq items={gonadorelinFaqs} />
        <H2>References</H2>
        <OL>
          <li>Matsuo H, Baba Y, Nair RM, Arimura A, Schally AV. Structure of the porcine LH- and FSH-releasing hormone. I. The proposed amino acid sequence. Biochem Biophys Res Commun. 1971;43(6):1334–1339. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/4936338/" external>4936338</A>.</li>
          <li>Chi L, Zhou W, Prikhozhan A, et al. Cloning and characterization of the human GnRH receptor. Mol Cell Endocrinol. 1993;91(1–2):R1–R6. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/8386108/" external>8386108</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const thymosinAlpha1Faqs = [
  { question: "What is thymosin alpha-1?", answer: "A 28-amino-acid, N-acetylated peptide that corresponds to the N-terminal region of prothymosin alpha, supplied here as a lyophilised research peptide." },
  { question: "Where does the sequence come from?", answer: "It was first isolated from calf thymus and is produced from prothymosin alpha by cleavage. It matches residues 2–29 of human prothymosin alpha." },
  { question: "Where can I read the full reference?", answer: "The thymosin alpha-1 compound profile covers identity, signalling studies and in-vitro applications in more detail." },
  { question: "Is it for human use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const thymosinAlpha1: GuideContent = {
  slug: "what-is-thymosin-alpha-1",
  title: "What is Thymosin Alpha-1?",
  description: "Thymosin alpha-1 is a 28-amino-acid N-acetylated peptide from prothymosin alpha, studied in dendritic-cell signalling assays. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: thymosinAlpha1Faqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/thymosin-alpha-1", text: "Thymosin Alpha-1 product page" },
          { href: "/compounds/thymosin-alpha-1", text: "Thymosin alpha-1 compound profile" },
          { href: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
          { href: "/research-hub/guides/research-peptides-uk", text: "Research Peptides UK: A Laboratory Guide" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is Thymosin Alpha-1?", "A short, literature-based introduction to thymosin alpha-1, a 28-residue peptide derived from prothymosin alpha, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        Thymosin alpha-1 is a 28-amino-acid, N-terminally acetylated peptide that corresponds to the N-terminal region of the precursor protein prothymosin alpha. It was first isolated from calf thymus. Published cell-culture work studies it in dendritic-cell and Toll-like receptor signalling assays. This page is a short primer. The fuller reference is the thymosin alpha-1 compound profile. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: linear 28-residue peptide, N-terminally acetylated, no disulfide bonds</li>
          <li>Parent protein: prothymosin alpha (residues 2–29 of the human protein)</li>
          <li>Molecular formula: C129H215N33O55; molecular weight about 3108.3 g/mol; CAS 62304-98-7</li>
          <li>Format: lyophilised solid</li>
        </UL>
        <H2>What it is</H2>
        <P>
          Thymosin alpha-1 was isolated from calf thymus and sequenced by Goldstein and colleagues, who described a heat-stable, highly acidic polypeptide of 28 residues [1]. Its acidity reflects the many aspartic and glutamic acid residues in the sequence.
        </P>
        <P>
          Later work showed that the peptide is produced by cleavage of prothymosin alpha. Because the N-terminus is acetylated, the peptide has no free N-terminal amine.
        </P>
        <H2>Research context</H2>
        <P>
          Cell-culture work centres on dendritic cells. In dendritic cells pulsed with Aspergillus fumigatus, the peptide was reported to induce maturation and interleukin-12 production through a p38 MAPK and NF-κB pathway involving MyD88 and Toll-like receptors [2]. A later study reported that it primed dendritic cells through Toll-like receptor 9 and induced indoleamine 2,3-dioxygenase expression in murine dendritic cells [3].
        </P>
        <P>
          These studies describe signalling pathways and do not by themselves identify a molecular binding target. This page does not summarise animal or clinical studies and does not describe use in people or animals.
        </P>
        <H2>Identity and analysis</H2>
        <P>
          Reference material of this kind is typically characterised by reversed-phase HPLC for purity and by mass spectrometry for identity. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What is HPLC purity analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass spectrometry for peptide identity</A>. The expected average mass is about 3108 Da, and a peptide of this size gives multiply charged ions. The sequence has no tryptophan, tyrosine or phenylalanine, so absorbance at 280 nm is negligible and 214 nm is the practical HPLC wavelength. The acetylated N-terminus means Edman sequencing is not applicable. Lot-specific results belong in the certificate of analysis supplied with the batch, not on this page.
        </P>
        <H2>Laboratory handling and storage</H2>
        <P>
          Thymosin Alpha-1 is supplied as a lyophilised solid. In general laboratory practice such material is kept dry, cold and away from light, and the sealed vial is allowed to reach room temperature before opening so moisture does not condense on the solid. Storage conditions and shelf life should follow the documentation supplied with the batch.
        </P>
        <P>
          For general method, see the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>, the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>, and <A href="/research-hub/guides/handling-lyophilised-peptide-vials">handling a lyophilised peptide vial</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured. Purity describes the solid in the vial, not the solution, and batch-specific data belongs in the certificate of analysis.
        </P>
        <H2>Frequently asked questions</H2>
        <Faq items={thymosinAlpha1Faqs} />
        <H2>References</H2>
        <OL>
          <li>Goldstein AL, Low TL, McAdoo M, et al. Thymosin alpha1: isolation and sequence analysis of an immunologically active thymic polypeptide. Proc Natl Acad Sci USA. 1977;74(2):725–729. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/265536/" external>265536</A>.</li>
          <li>Romani L, Bistoni F, Gaziano R, et al. Thymosin alpha 1 activates dendritic cells for antifungal Th1 resistance through toll-like receptor signaling. Blood. 2004;103(11):4232–4239. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/14982877/" external>14982877</A>.</li>
          <li>Romani L, Bistoni F, Perruccio K, et al. Thymosin alpha1 activates dendritic cell tryptophan catabolism and establishes a regulatory environment for balance of inflammation and tolerance. Blood. 2006;108(7):2265–2274. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/16741252/" external>16741252</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const selankFaqs = [
  { question: "What is Selank?", answer: "A synthetic heptapeptide, Thr-Lys-Pro-Arg-Pro-Gly-Pro, that is an analogue of the tetrapeptide tuftsin, supplied here as a lyophilised research peptide." },
  { question: "What is tuftsin?", answer: "Tuftsin is the tetrapeptide Thr-Lys-Pro-Arg. Selank keeps that sequence and adds Pro-Gly-Pro at the C-terminus." },
  { question: "What assays is it used in?", answer: "Published laboratory work includes enzyme-inhibition assays, such as enkephalin-degrading enzymes from human serum, and gene-expression profiling." },
  { question: "Is it for human use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const selank: GuideContent = {
  slug: "what-is-selank",
  title: "What is Selank?",
  description: "Selank is a synthetic heptapeptide analogue of tuftsin, studied in enzyme-inhibition and gene-expression assays. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: selankFaqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/selank", text: "Selank product page" },
          { href: "/research-hub/guides/what-is-a-peptide", text: "What is a peptide?" },
          { href: "/research-hub/guides/research-peptides-uk", text: "Research Peptides UK: A Laboratory Guide" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is Selank?", "A short, literature-based introduction to Selank, a synthetic heptapeptide related to tuftsin, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        Selank is a synthetic heptapeptide, Thr-Lys-Pro-Arg-Pro-Gly-Pro. It is an analogue of tuftsin, the tetrapeptide Thr-Lys-Pro-Arg, extended at the C-terminus by Pro-Gly-Pro. Published laboratory work studies it in enzyme-inhibition assays and gene-expression profiling. This page is a short orientation to the literature, not a product claim. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: synthetic heptapeptide, tuftsin analogue</li>
          <li>Sequence: Thr-Lys-Pro-Arg-Pro-Gly-Pro</li>
          <li>Molecular formula: C33H57N11O9; molecular weight about 751.9 g/mol; CAS 129954-34-3</li>
          <li>Format: lyophilised solid</li>
        </UL>
        <H2>What it is</H2>
        <P>
          Selank has seven residues and no non-proteinogenic amino acids. Its first four residues are the sequence of tuftsin, a tetrapeptide, and the added Pro-Gly-Pro tail is the feature that defines the analogue.
        </P>
        <P>
          A related heptapeptide, Semax, shares the same Pro-Gly-Pro tail and is often studied alongside it in the same papers.
        </P>
        <H2>Research context</H2>
        <P>
          In an enzyme assay using human serum, Selank inhibited enkephalin-degrading enzymes in a dose-dependent manner, with an IC50 of 20 µM. The pentapeptide fragments of the heptapeptides also inhibited the enzymes, while the tri-, tetra- and hexapeptide fragments did not [1].
        </P>
        <P>
          Gene-expression studies on Selank have also been published, many of them in animal tissue. Those are outside the scope of this page, which does not describe use in people or animals. Assay conditions should be taken from the methods of the papers being followed.
        </P>
        <H2>Identity and analysis</H2>
        <P>
          Reference material of this kind is typically characterised by reversed-phase HPLC for purity and by mass spectrometry for identity. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What is HPLC purity analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass spectrometry for peptide identity</A>. At about 752 Da the peptide can be seen as singly or doubly charged ions. The sequence has no aromatic residues, so absorbance at 280 nm is negligible and detection near 214 nm, at the peptide bond, is the practical HPLC choice. The three proline residues can influence retention and fragmentation, which is worth remembering when reading chromatograms. Lot-specific results belong in the certificate of analysis supplied with the batch, not on this page.
        </P>
        <H2>Laboratory handling and storage</H2>
        <P>
          Selank is supplied as a lyophilised solid. In general laboratory practice such material is kept dry, cold and away from light, and the sealed vial is allowed to reach room temperature before opening so moisture does not condense on the solid. Storage conditions and shelf life should follow the documentation supplied with the batch.
        </P>
        <P>
          For general method, see the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>, the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>, and <A href="/research-hub/guides/handling-lyophilised-peptide-vials">handling a lyophilised peptide vial</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured. Purity describes the solid in the vial, not the solution, and batch-specific data belongs in the certificate of analysis.
        </P>
        <H2>Frequently asked questions</H2>
        <Faq items={selankFaqs} />
        <H2>References</H2>
        <OL>
          <li>Kost NV, Sokolov OIu, Gabaeva MV, Grivennikov IA, Andreeva LA, Miasoedov NF, Zozulia AA. Semax and selank inhibit the enkephalin-degrading enzymes from human serum. Bioorg Khim. 2001;27(3):180–183 (in Russian). DOI: <A href="https://doi.org/10.1023/a:1011373002885" external>10.1023/a:1011373002885</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/11443939/" external>11443939</A>.</li>
          <li>PubChem record for Selank, CID <A href="https://pubchem.ncbi.nlm.nih.gov/compound/11765600" external>11765600</A> (formula, weight, CAS).</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const ss31Faqs = [
  { question: "What is SS-31?", answer: "A synthetic tetrapeptide, D-Arg-Dmt-Lys-Phe-NH2, from the aromatic-cationic class of mitochondria-targeted peptides, supplied here as a lyophilised research peptide." },
  { question: "What does Dmt mean?", answer: "Dmt is 2′,6′-dimethyltyrosine, a non-proteinogenic residue at position 2 of the sequence." },
  { question: "What is cardiolipin?", answer: "An anionic phospholipid found in the inner mitochondrial membrane. It is the binding partner described for SS-31 in the published biophysical work." },
  { question: "Is it for human use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const ss31: GuideContent = {
  slug: "what-is-ss-31",
  title: "What is SS-31?",
  description: "SS-31 is a synthetic mitochondria-targeted tetrapeptide studied in cardiolipin-binding assays. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: ss31Faqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/ss-31", text: "SS-31 product page" },
          { href: "/research-hub/guides/what-is-mots-c", text: "What is MOTS-c?" },
          { href: "/research-hub/guides/research-peptides-uk", text: "Research Peptides UK: A Laboratory Guide" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is SS-31?", "A short, literature-based introduction to SS-31, a synthetic mitochondria-targeted tetrapeptide, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        SS-31 is a synthetic tetrapeptide, D-Arg-Dmt-Lys-Phe-NH2, from the aromatic-cationic class of mitochondria-targeted peptides. In published biophysical work it binds cardiolipin, an anionic phospholipid of the inner mitochondrial membrane. This page is a short orientation to the literature, not a product claim. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: synthetic tetrapeptide amide, aromatic-cationic, mitochondria-targeted</li>
          <li>Sequence: D-Arg-Dmt-Lys-Phe-NH2 (Dmt = 2′,6′-dimethyltyrosine)</li>
          <li>Also written as: elamipretide, MTP-131</li>
          <li>Molecular formula: C32H49N9O5; molecular weight about 639.8 g/mol; CAS 736992-21-5</li>
        </UL>
        <H2>What it is</H2>
        <P>
          SS-31 has four residues, including a D-configured arginine and the non-proteinogenic residue Dmt, with a C-terminal amide. The alternating basic and aromatic residues give the peptide a net positive charge and aromatic character.
        </P>
        <P>
          It is one of a family of short aromatic-cationic peptides developed to localise to mitochondria. The identifiers above are taken from the PubChem record for elamipretide.
        </P>
        <H2>Research context</H2>
        <P>
          Using a polarity-sensitive fluorescent analogue of SS-31, Birk and colleagues showed that the peptide binds with high affinity to cardiolipin. They also reported that the SS-31 and cardiolipin complex inhibited the cytochrome c peroxidase activity that catalyses cardiolipin peroxidation [1]. Those are biophysical and biochemical readouts.
        </P>
        <P>
          The same paper includes animal experiments, which are outside the scope of this page. This page does not describe use in people or animals. Assay conditions should be taken from the methods of the papers being followed.
        </P>
        <H2>Identity and analysis</H2>
        <P>
          Reference material of this kind is typically characterised by reversed-phase HPLC for purity and by mass spectrometry for identity. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What is HPLC purity analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass spectrometry for peptide identity</A>. At about 640 Da the peptide is usually seen as a singly charged ion, with a doubly charged ion also possible because of its two basic side chains. The dimethyltyrosine and phenylalanine residues absorb near 280 nm as well as at 214 nm. The D-arginine is not distinguished from L-arginine by mass alone. Lot-specific results belong in the certificate of analysis supplied with the batch, not on this page.
        </P>
        <H2>Laboratory handling and storage</H2>
        <P>
          SS-31 is supplied as a lyophilised solid. In general laboratory practice such material is kept dry, cold and away from light, and the sealed vial is allowed to reach room temperature before opening so moisture does not condense on the solid. Storage conditions and shelf life should follow the documentation supplied with the batch.
        </P>
        <P>
          For general method, see the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>, the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>, and <A href="/research-hub/guides/handling-lyophilised-peptide-vials">handling a lyophilised peptide vial</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured. Purity describes the solid in the vial, not the solution, and batch-specific data belongs in the certificate of analysis.
        </P>
        <H2>Frequently asked questions</H2>
        <Faq items={ss31Faqs} />
        <H2>References</H2>
        <OL>
          <li>Birk AV, Liu S, Soong Y, Mills W, Singh P, Warren JD, Seshan SV, Pardee JD, Szeto HH. The mitochondrial-targeted compound SS-31 re-energizes ischemic mitochondria by interacting with cardiolipin. J Am Soc Nephrol. 2013;24(8):1250–1261. DOI: <A href="https://doi.org/10.1681/ASN.2012121216" external>10.1681/ASN.2012121216</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/23813215/" external>23813215</A>.</li>
          <li>PubChem record for elamipretide, CID <A href="https://pubchem.ncbi.nlm.nih.gov/compound/11764719" external>11764719</A> (formula, weight, CAS).</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

export const compoundPrimerRegistry: readonly GuideContent[] = [tesamorelin, ipamorelin, cjc1295, ghrp2, gonadorelin, thymosinAlpha1, selank, ss31];
