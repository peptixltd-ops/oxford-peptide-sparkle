// @ts-nocheck -- same convention as the other content clusters
/**
 * Four research guides (GLOW/KLOW blend composition, Semax, KPV, cagrilintide). STAGED: not registered on the live site.
 * Research use only. No named authors or reviewers are claimed (noReviewer).
 * FAQ text is rendered visibly (fold-away) and is also the source of each page's single FAQPage markup.
 * Composition statements for GLOW and KLOW come only from the site's own product listings (lib/products.ts).
 * Every reference below was generated from its PubMed record and the DOI checked against Crossref.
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
function FaqFold({ items }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div>
      {items.map((f) => (
        <details key={f.question} className="group border-b border-navy-deep/15 py-4 first:border-t">
          <summary className="cursor-pointer font-display text-lg font-medium leading-snug flex items-start justify-between gap-4 list-none [&::-webkit-details-marker]:hidden">
            <span>{f.question}</span>
            <span className="shrink-0 text-gold text-xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="mt-2 pr-8 text-sm leading-relaxed text-navy-deep/90">{f.answer}</p>
        </details>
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

const glowKlowFaqs = [
  { question: "What does GLOW contain?", answer: "The GLOW listing names three peptides: GHK-Cu, BPC-157 and TB-500. It is listed at 70 mg, as a lyophilised powder." },
  { question: "What does KLOW contain?", answer: "The KLOW listing names four peptides: KPV, LL-37, GHK-Cu and TB-500. It is listed as an 80 mg blend, as a lyophilised powder." },
  { question: "Where are the amounts of each component?", answer: "The listings do not state them. Confirm composition and batch data on the certificate of analysis that matches the vial." },
];

const glowKlow: GuideContent = {
  slug: "glow-and-klow-blend-composition",
  title: "GLOW and KLOW Blend Composition",
  description: "Peptides listed in GLOW (GHK-Cu, BPC-157, TB-500) and KLOW (KPV, LL-37, GHK-Cu, TB-500), with references. For in-vitro laboratory research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: glowKlowFaqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/glow", text: "GLOW product page" },
          { href: "/products/klow", text: "KLOW product page" },
          { href: "/shop/research-blends", text: "Research blends" },
          { href: "/research-hub/guides/what-is-ghk-cu", text: "What is GHK-Cu?" },
          { href: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
          { href: "/research-hub/guides/what-is-kpv", text: "What is KPV?" },
        ]}
      />
    ),
    hero: hero("BLEND REFERENCE", "GLOW and KLOW Blend Composition", "What the GLOW and KLOW catalogue listings state about their composition, and what the literature says about each listed component, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        GLOW and KLOW are multi-peptide research blends, each supplied as one lyophilised vial. The product listings name the components. GLOW lists GHK-Cu, BPC-157 and TB-500. KLOW lists KPV, LL-37, GHK-Cu and TB-500. The listings do not give per-component amounts, so this page does not either. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Composition as listed</H2>
        <UL>
          <li><strong><A href="/products/glow">GLOW</A>, 70 mg:</strong> GHK-Cu, BPC-157, TB-500</li>
          <li><strong><A href="/products/klow">KLOW</A>, 80 mg blend:</strong> KPV, LL-37, GHK-Cu, TB-500</li>
        </UL>
        <P>
          Both are lyophilised powders. The listings give the component names and the listed size only. They do not state per-component amounts or ratios, so none are given here.
        </P>
        <H2>The listed components</H2>
        <UL>
          <li><strong>GHK-Cu</strong> is the copper(II) complex of Gly-His-Lys. In fibroblast cultures it was reported to raise collagen synthesis [1]. See <A href="/research-hub/guides/what-is-ghk-cu">What is GHK-Cu?</A></li>
          <li><strong>BPC-157</strong> is a 15-residue peptide. In rat tendon fibroblast cultures it increased growth hormone receptor expression [2].</li>
          <li><strong>TB-500</strong> is a catalogue name for a thymosin β4 fragment. The actin-binding site of thymosin β4 includes a hexapeptide motif at residues 17–22 [3]. See <A href="/research-hub/guides/what-is-tb-500">What is TB-500?</A></li>
          <li><strong>KPV</strong> is the tripeptide Lys-Pro-Val from α-MSH. In keratinocyte lines it changed intracellular calcium without raising cyclic AMP [4]. See <A href="/research-hub/guides/what-is-kpv">What is KPV?</A></li>
          <li><strong>LL-37</strong> is a 37-residue human peptide whose helical structure depends on the anions and concentration in solution [5].</li>
        </UL>
        <H2>Reading a blend vial in the laboratory</H2>
        <UL>
          <li>Handle the vial as one mixed solid. Components are dissolved together in one diluent.</li>
          <li>Use the batch certificate of analysis for composition and purity, and check that the batch number matches the vial.</li>
          <li>Plan any assay around each component's own published methods. A result with the blend is not a result for one component.</li>
        </UL>
        <P>
          For general method, see the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A> and the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured.
        </P>
        <H2>Frequently asked questions</H2>
        <FaqFold items={glowKlowFaqs} />
        <H2>References</H2>
        <OL>
          <li>Maquart FX, Pickart L, Laurent M, Gillery P, Monboisse JC, Borel JP. Stimulation of collagen synthesis in fibroblast cultures by the tripeptide-copper complex glycyl-L-histidyl-L-lysine-Cu2+. FEBS Lett. 1988;238(2):343–346. DOI: <A href="https://doi.org/10.1016/0014-5793(88)80509-x" external>10.1016/0014-5793(88)80509-x</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/3169264/" external>3169264</A>.</li>
          <li>Chang CH, Tsai WC, Hsu YH, Pang JH. Pentadecapeptide BPC 157 enhances the growth hormone receptor expression in tendon fibroblasts. Molecules. 2014;19(11):19066–19077. DOI: <A href="https://doi.org/10.3390/molecules191119066" external>10.3390/molecules191119066</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/25415472/" external>25415472</A>.</li>
          <li>Van Troys M, Dewitte D, Goethals M, Carlier MF, Vandekerckhove J, Ampe C. The actin binding site of thymosin beta 4 mapped by mutational analysis. EMBO J. 1996;15(2):201–210. DOI: <A href="https://doi.org/10.1002/j.1460-2075.1996.tb00350.x" external>10.1002/j.1460-2075.1996.tb00350.x</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/8617195/" external>8617195</A>.</li>
          <li>Elliott RJ, Szabo M, Wagner MJ, Kemp EH, MacNeil S, Haycock JW. alpha-Melanocyte-stimulating hormone, MSH 11-13 KPV and adrenocorticotropic hormone signalling in human keratinocyte cells. J Invest Dermatol. 2004;122(4):1010–1019. DOI: <A href="https://doi.org/10.1111/j.0022-202X.2004.22404.x" external>10.1111/j.0022-202X.2004.22404.x</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/15102092/" external>15102092</A>.</li>
          <li>Johansson J, Gudmundsson GH, Rottenberg ME, Berndt KD, Agerberth B. Conformation-dependent antibacterial activity of the naturally occurring human peptide LL-37. J Biol Chem. 1998;273(6):3718–3724. DOI: <A href="https://doi.org/10.1074/jbc.273.6.3718" external>10.1074/jbc.273.6.3718</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/9452503/" external>9452503</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const semaxFaqs = [
  { question: "What is Semax?", answer: "A synthetic heptapeptide, Met-Glu-His-Phe-Pro-Gly-Pro, that combines ACTH residues 4–7 with a C-terminal Pro-Gly-Pro tripeptide. It is supplied here as a lyophilised research peptide." },
  { question: "What laboratory assays use it?", answer: "Published work includes inhibition of enkephalin-degrading enzymes from human serum, membrane-binding studies, and copper(II) and zinc(II) coordination chemistry with cell-culture follow-up." },
  { question: "Is it for human or animal use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const semax: GuideContent = {
  slug: "what-is-semax",
  title: "What is Semax?",
  description: "Semax is a synthetic ACTH(4-10) analogue heptapeptide: sequence, structure and in-vitro assay references. For in-vitro laboratory research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: semaxFaqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/semax", text: "Semax product page" },
          { href: "/shop/neuropeptide-research", text: "Neuropeptide research peptides" },
          { href: "/research-hub/guides/what-is-selank", text: "What is Selank?" },
          { href: "/shop", text: "All research peptides" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is Semax?", "A short, literature-based introduction to Semax, a synthetic heptapeptide related to ACTH, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        Semax is a synthetic heptapeptide, Met-Glu-His-Phe-Pro-Gly-Pro. It joins residues 4–7 of adrenocorticotropic hormone (ACTH) to a C-terminal Pro-Gly-Pro tripeptide, and the literature calls it an ACTH(4–10) analogue. Published laboratory work covers enzyme-inhibition assays, membrane binding and copper(II) coordination. This page is a short orientation to that literature, not a product claim. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: synthetic heptapeptide, ACTH(4–10) analogue</li>
          <li>Sequence: Met-Glu-His-Phe-Pro-Gly-Pro</li>
          <li>Molecular formula C37H51N9O10S; molecular weight about 813.9 g/mol; CAS 80714-61-0</li>
          <li>Catalogue sizes on the <A href="/products/semax">Semax product page</A>: 10 mg and 30 mg, lyophilised</li>
        </UL>
        <H2>Structure and origin</H2>
        <P>
          Native ACTH(4–10) runs Met-Glu-His-Phe-Arg-Trp-Gly. Semax keeps the first four residues and replaces the rest with Pro-Gly-Pro. In incubations with rat forebrain membranes its half-life was longer than 1 h, and dipeptidyl aminopeptidases removed residues stepwise, leaving the pentapeptide His-Phe-Pro-Gly-Pro and then Pro-Gly-Pro [2].
        </P>
        <H2>Laboratory research areas</H2>
        <UL>
          <li><strong>Enzyme inhibition.</strong> Semax inhibited enkephalin-degrading enzymes from human serum, with an IC50 of about 10 µM. Pentapeptide fragments were also active, but tri-, tetra- and hexapeptide fragments were not [1].</li>
          <li><strong>Membrane binding.</strong> Tritium-labelled Semax bound rat forebrain membranes in a specific, reversible, calcium-dependent way, with a Kd of about 2.4 nM [2].</li>
          <li><strong>Metal coordination.</strong> Semax binds copper(II). Acetylating the N-terminus changes the copper complex, and in SH-SY5Y cells the acetylated form did not protect against Cu(II)-induced toxicity [3]. In vitro, Semax removed Cu(II) from Cu(II)-amyloid-β species and reduced copper-driven ROS, and it protected SH-SY5Y cells from the resulting oxidative stress [4].</li>
        </UL>
        <P>
          This page does not summarise animal or clinical studies, and it does not describe use in people or animals.
        </P>
        <H2>Laboratory handling</H2>
        <P>
          Semax is supplied as a lyophilised solid. Keep it dry and cold, and let the sealed vial reach room temperature before opening. See the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A> and the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured; batch data is on the certificate of analysis. Assay concentrations should come from the methods of the papers being followed, not from this page.
        </P>
        <H2>Frequently asked questions</H2>
        <FaqFold items={semaxFaqs} />
        <H2>References</H2>
        <OL>
          <li>Kost NV, Sokolov OIu, Gabaeva MV, et al. Semax and selank inhibit the enkephalin-degrading enzymes from human serum (in Russian). Bioorg Khim. 2001;27(3):180–183. DOI: <A href="https://doi.org/10.1023/a:1011373002885" external>10.1023/a:1011373002885</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/11443939/" external>11443939</A>.</li>
          <li>Dolotov OV, Zolotarev IuA, Dorokhova EM, et al. The binding of Semax, ACTH 4-10 heptapeptide, to plasma membranes of the rat forebrain basal nuclei and its biodegradation] (in Russian). Bioorg Khim. 2004;30(3):241–246. DOI: <A href="https://doi.org/10.1023/b:rubi.0000030127.46845.f0" external>10.1023/b:rubi.0000030127.46845.f0</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/15344653/" external>15344653</A>.</li>
          <li>Magrì A, Tabbì G, Giuffrida A, et al. Influence of the N-terminus acetylation of Semax, a synthetic analog of ACTH(4-10), on copper(II) and zinc(II) coordination and biological properties. J Inorg Biochem. 2016;164:59–69. DOI: <A href="https://doi.org/10.1016/j.jinorgbio.2016.08.013" external>10.1016/j.jinorgbio.2016.08.013</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/27586814/" external>27586814</A>.</li>
          <li>Tomasello MF, Di Rosa MC, Naletova I, et al. Semax, a Copper Chelator Peptide, Decreases the Cu(II)-Catalyzed ROS Production and Cytotoxicity of aβ by Metal Ion Stripping and Redox Silencing. Bioinorg Chem Appl. 2025;2025:4226220. DOI: <A href="https://doi.org/10.1155/bca/4226220" external>10.1155/bca/4226220</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/40496623/" external>40496623</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const kpvFaqs = [
  { question: "What is KPV?", answer: "The tripeptide Lys-Pro-Val, which is residues 11–13 at the C-terminus of the 13-residue hormone α-MSH. It is supplied here as a lyophilised research peptide." },
  { question: "What do cell-culture studies measure with it?", answer: "Published readouts include PepT1-mediated uptake, NF-κB and MAP kinase signalling, cytokine and chemokine secretion, and intracellular calcium in keratinocyte, epithelial and T-cell lines." },
  { question: "Is it for human or animal use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const kpv: GuideContent = {
  slug: "what-is-kpv",
  title: "What is KPV?",
  description: "KPV is the C-terminal Lys-Pro-Val tripeptide of alpha-MSH: structure and cell-culture literature, referenced. For in-vitro laboratory research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: kpvFaqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/kpv", text: "KPV product page" },
          { href: "/products/klow", text: "KLOW blend, which lists KPV" },
          { href: "/shop/melanocortin-receptor-research", text: "Melanocortin receptor research peptides" },
          { href: "/research-hub/guides/glow-and-klow-blend-composition", text: "GLOW and KLOW blend composition" },
          { href: "/shop", text: "All research peptides" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is KPV?", "A short, literature-based introduction to KPV, the C-terminal tripeptide of α-MSH, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        KPV is the tripeptide Lys-Pro-Val, the C-terminal end (residues 11–13) of α-melanocyte-stimulating hormone (α-MSH). Published cell-culture work follows it through PepT1 uptake, NF-κB signalling and calcium readouts in several cell types. This page is a short orientation to that literature, not a product claim. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: tripeptide fragment of α-MSH, residues 11–13</li>
          <li>Sequence: Lys-Pro-Val</li>
          <li>Molecular formula C16H30N4O4; molecular weight about 342.4 g/mol; CAS 67727-97-3</li>
          <li>Catalogue size on the <A href="/products/kpv">KPV product page</A>: 10 mg, lyophilised</li>
        </UL>
        <H2>Origin and naming</H2>
        <P>
          α-MSH is a 13-residue peptide cut from pro-opiomelanocortin. KPV is its C-terminal tripeptide (residues 11–13). A review reports that KPV can bind MC-1R and modulate the function of antigen-presenting cells in vitro [4]. KPV is also listed in the <A href="/products/klow">KLOW blend</A>.
        </P>
        <H2>Laboratory research areas</H2>
        <UL>
          <li><strong>Receptor signalling.</strong> In human keratinocytes, α-MSH and KPV did not raise cyclic AMP, but both changed intracellular calcium under defined conditions. In CHO cells expressing MC-1R, both raised calcium [1].</li>
          <li><strong>Transport.</strong> In intestinal epithelial and T-cell lines, nanomolar KPV reduced NF-κB and MAP kinase activation and cytokine secretion. Uptake studies pointed to the PepT1 transporter [2].</li>
          <li><strong>NF-κB pathway.</strong> In bronchial epithelial cells, KPV reduced NF-κB reporter activity, IL-8 and eotaxin secretion, and was linked to nuclear import, IκBα stabilisation and less p65RelA nuclear translocation [3].</li>
        </UL>
        <P>
          This page does not summarise animal or clinical studies, and it does not describe use in people or animals.
        </P>
        <H2>Laboratory handling</H2>
        <P>
          KPV is supplied as a lyophilised solid. Keep it dry and cold, and let the sealed vial reach room temperature before opening. See the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A> and the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured; batch data is on the certificate of analysis. Assay concentrations should come from the methods of the papers being followed.
        </P>
        <H2>Frequently asked questions</H2>
        <FaqFold items={kpvFaqs} />
        <H2>References</H2>
        <OL>
          <li>Elliott RJ, Szabo M, Wagner MJ, Kemp EH, MacNeil S, Haycock JW. alpha-Melanocyte-stimulating hormone, MSH 11-13 KPV and adrenocorticotropic hormone signalling in human keratinocyte cells. J Invest Dermatol. 2004;122(4):1010–1019. DOI: <A href="https://doi.org/10.1111/j.0022-202X.2004.22404.x" external>10.1111/j.0022-202X.2004.22404.x</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/15102092/" external>15102092</A>.</li>
          <li>Dalmasso G, Charrier-Hisamuddin L, Nguyen HT, Yan Y, Sitaraman S, Merlin D. PepT1-mediated tripeptide KPV uptake reduces intestinal inflammation. Gastroenterology. 2008;134(1):166–178. DOI: <A href="https://doi.org/10.1053/j.gastro.2007.10.026" external>10.1053/j.gastro.2007.10.026</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/18061177/" external>18061177</A>.</li>
          <li>Land SC. Inhibition of cellular and systemic inflammation cues in human bronchial epithelial cells by melanocortin-related peptides: mechanism of KPV action and a role for MC3R agonists. Int J Physiol Pathophysiol Pharmacol. 2012;4(2):59–73. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/22837805/" external>22837805</A>.</li>
          <li>Luger TA, Scholzen TE, Brzoska T, Böhm M. New insights into the functions of alpha-MSH and related peptides in the immune system. Ann N Y Acad Sci. 2003;994:133–140. DOI: <A href="https://doi.org/10.1111/j.1749-6632.2003.tb03172.x" external>10.1111/j.1749-6632.2003.tb03172.x</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/12851308/" external>12851308</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const cagrilintideFaqs = [
  { question: "What is cagrilintide?", answer: "A lipidated, long-acting amylin analogue with an intramolecular disulfide bond, supplied here as a lyophilised research peptide." },
  { question: "Which receptors does it engage in the literature?", answer: "The calcitonin receptor and the amylin receptors AMY1, AMY2 and AMY3, which are calcitonin receptor and RAMP1–3 complexes. Cryo-EM structures with Gs-coupled receptors have been published." },
  { question: "Is it for human or animal use?", answer: "No. It is supplied strictly for in-vitro laboratory research and is not for human or animal use." },
];

const cagrilintide: GuideContent = {
  slug: "what-is-cagrilintide",
  title: "What is Cagrilintide?",
  description: "Cagrilintide is a lipidated, long-acting amylin analogue: structure and amylin receptor literature, referenced. For in-vitro laboratory research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  faqs: cagrilintideFaqs,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/cagrilintide", text: "Cagrilintide product page" },
          { href: "/shop/amylin-receptor-research", text: "Amylin receptor research peptides" },
          { href: "/compounds/eloralintide", text: "Eloralintide compound profile" },
          { href: "/shop", text: "All research peptides" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is Cagrilintide?", "A short, literature-based introduction to cagrilintide, a long-acting amylin analogue, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        Cagrilintide is a lipidated, long-acting analogue of the peptide hormone amylin. In the literature it acts as an agonist at the calcitonin receptor (CTR) and at the three amylin receptors, which pair CTR with RAMP1, RAMP2 or RAMP3. Published structural work maps how it binds those receptors. This page is a short orientation to that literature, not a product claim. The material is for in-vitro research only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Class: lipidated, long-acting amylin analogue</li>
          <li>Molecular formula C194H312N54O59S2; molecular weight about 4409 g/mol; CAS 1415456-99-3</li>
          <li>Receptors in the literature: calcitonin receptor and AMY1–AMY3</li>
          <li>Catalogue sizes on the <A href="/products/cagrilintide">Cagrilintide product page</A>: 5 mg and 10 mg, lyophilised</li>
        </UL>
        <H2>Structure and design</H2>
        <P>
          Human amylin readily forms amyloid fibrils, which makes analogue design challenging. Cagrilintide was developed as a stable, lipidated amylin analogue, and the medicinal-chemistry work behind it is described in [1]. The PubChem record shows an intramolecular disulfide bond and a fatty diacid attached through a γ-glutamyl linker [5].
        </P>
        <H2>Receptor pharmacology</H2>
        <P>
          Amylin receptors are heterodimers of the calcitonin receptor with RAMP1, RAMP2 or RAMP3, named AMY1, AMY2 and AMY3 [4]. Cryo-EM structures show cagrilintide bound to Gs-coupled AMY1, AMY2, AMY3 and CTR. It has an amylin-like binding mode, but it produces distinct receptor dynamics compared with other peptides [2].
        </P>
        <P>
          A second structural study of AMY1–Gs and CTR–Gs describes a "bypass" binding mode. Residue Phe23 anchors the peptide at the transmembrane bundle, a Glu14–Arg17 salt bridge supports the helix, and the C-terminal Pro37 contacts the extracellular domain. Signalling through Gs was non-selective across CTR and AMY1 [3].
        </P>
        <P>
          This page does not summarise animal or clinical studies, and it does not describe use in people or animals.
        </P>
        <H2>Laboratory handling</H2>
        <P>
          Cagrilintide is supplied as a lyophilised solid. Keep it dry and cold, and let the sealed vial reach room temperature before opening. See the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A> and the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>. Catalogue material is Purity ≥99% (HPLC Verified) and UK Manufactured; batch data is on the certificate of analysis.
        </P>
        <H2>Frequently asked questions</H2>
        <FaqFold items={cagrilintideFaqs} />
        <H2>References</H2>
        <OL>
          <li>Kruse T, Hansen JL, Dahl K, et al. Development of Cagrilintide, a Long-Acting Amylin Analogue. J Med Chem. 2021;64(15):11183–11194. DOI: <A href="https://doi.org/10.1021/acs.jmedchem.1c00565" external>10.1021/acs.jmedchem.1c00565</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/34288673/" external>34288673</A>.</li>
          <li>Cao J, Belousoff MJ, Johnson RM, et al. Structural and dynamic features of cagrilintide binding to calcitonin and amylin receptors. Nat Commun. 2025;16(1):3389. DOI: <A href="https://doi.org/10.1038/s41467-025-58680-y" external>10.1038/s41467-025-58680-y</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/40204768/" external>40204768</A>.</li>
          <li>Gu YM, Yuan QN, Li X, He Q, Xu HE, Zhao LH. Structural and mechanistic insights into dual activation of cagrilintide in amylin and calcitonin receptors. Acta Pharmacol Sin. 2026;47(1):162–172. DOI: <A href="https://doi.org/10.1038/s41401-025-01635-2" external>10.1038/s41401-025-01635-2</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/40847076/" external>40847076</A>.</li>
          <li>Hay DL, Garelja ML, Poyner DR, Walker CS. Update on the pharmacology of calcitonin/CGRP family of peptides: IUPHAR Review 25. Br J Pharmacol. 2018;175(1):3–17. DOI: <A href="https://doi.org/10.1111/bph.14075" external>10.1111/bph.14075</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/29059473/" external>29059473</A>.</li>
          <li>PubChem record for cagrilintide, CID <A href="https://pubchem.ncbi.nlm.nih.gov/compound/171397054" external>171397054</A> (formula, weight, CAS).</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials mentioned are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis or therapeutic use. Not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

export const guidesBatchRegistry: readonly GuideContent[] = [glowKlow, semax, kpv, cagrilintide];
