// @ts-nocheck -- same convention as the other content clusters
/**
 * Three research primers (GHK-Cu, TB-500, MOTS-c), published 4 Dec 2026. Research use only.
 * Text is the approved draft from /workspace/orp/guide-drafts-2026-12-03/ (preview banner lines removed).
 * No named authors or reviewers are claimed (noReviewer): these pages are published by Oxford Research Peptides.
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

const ghkCu: GuideContent = {
  slug: "what-is-ghk-cu",
  title: "What is GHK-Cu?",
  description: "GHK-Cu, the copper(II) complex of glycyl-L-histidyl-L-lysine, is a research primer for in-vitro copper-binding and fibroblast assays. Research use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/ahk-cu", text: "AHK-Cu, a related copper-binding tripeptide" },
          { href: "/products/glow", text: "GLOW blend (GHK-Cu, BPC-157 and TB-500)" },
          { href: "/research-hub/guides/what-is-tb-500", text: "What is TB-500?" },
          { href: "/shop/copper-peptides-bioregulators", text: "Copper Peptides & Bioregulators" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is GHK-Cu?", "A concise, literature-based introduction to GHK-Cu (the copper(II) complex of the tripeptide glycyl-L-histidyl-L-lysine) for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        GHK-Cu is the copper(II) complex of the tripeptide glycyl-L-histidyl-L-lysine (often abbreviated GHK or Gly-His-Lys). The peptide was first described from human serum and later identified as this tripeptide sequence. Published cell-culture work uses the copper complex in copper-binding and fibroblast assays, including measurements of collagen synthesis. This page summarises that literature at the mechanism and assay level. It is not a product claim, and the material is not for human or veterinary use.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Compound: GHK-Cu (glycyl-L-histidyl-L-lysine copper(II) complex)</li>
          <li>Class: Copper-binding tripeptide</li>
          <li>Reported laboratory context: Copper(II) complex formation; cultured <A href="/research-hub/glossary/fibroblast">fibroblasts</A> and other cell-culture systems</li>
          <li>Evidence discussed here: Peer-reviewed in-vitro and cell-culture literature</li>
          <li>Catalogue sizes listed on the <A href="/products/ghk-cu">GHK-Cu product page</A>: 50 mg and 100 mg, as a lyophilised solid</li>
        </UL>
        <H2>Origin and naming</H2>
        <P>
          A short serum peptide was reported in 1973 and, in 1977, identified as glycyl-histidyl-lysine. Later work treated the copper(II) complex of this tripeptide, commonly written GHK-Cu, as the form used in many cell-culture experiments. The catalogue name on this site is GHK-Cu. This page uses that name and the full chemical description interchangeably. It does not discuss any other copper-binding peptides. GHK-Cu is listed in the <A href="/">research peptides UK</A> catalogue.
        </P>
        <H2>What published studies report at the assay level</H2>
        <P>
          Pickart and colleagues reported that the tripeptide readily forms complexes with copper(II) and, in cultured hepatoma cells, increased measured copper uptake when the peptide was added with copper.
        </P>
        <P>
          In fibroblast cultures, Maquart and colleagues reported that GHK-Cu increased collagen synthesis. In that study, the effect began at very low concentrations, reached a maximum at 10⁻⁹ M, and was independent of any change in cell number. Those figures are historical assay observations from a single paper. They are not instructions for use, and they are not a specification for any catalogue item.
        </P>
        <P>
          This page does not interpret those results as evidence of tissue repair, cosmetic use, or any effect in people or animals.
        </P>
        <H2>Typical in-vitro assay contexts</H2>
        <P>
          Laboratories that work with GHK-Cu typically do so in cell-culture or biochemical systems, for example:
        </P>
        <UL>
          <li>Copper(II) complexation or metal-uptake experiments in cultured cells</li>
          <li>Fibroblast culture assays that measure collagen synthesis or related extracellular-matrix readouts</li>
          <li>Other cell-based comparisons of the free tripeptide and its copper complex, where that distinction is part of the experimental design</li>
        </UL>
        <P>
          Assay concentrations, media, and endpoints should be taken from the methods of the papers being followed, not from this primer.
        </P>
        <H2>Laboratory handling</H2>
        <P>
          GHK-Cu is listed in the catalogue as a lyophilised solid (see <A href="/research-hub/glossary/lyophilisation">lyophilisation</A>). In general laboratory practice, lyophilised peptides are kept dry, protected from moisture and unnecessary light, and reconstituted in a suitable aqueous solvent shortly before use in an assay. Repeated freeze–thaw of working solutions is usually avoided. This page does not set storage temperatures, shelf life, or solution-stability periods. For general laboratory practice, see the existing <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A> and <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>. Where a specific protocol or monograph gives different conditions, those instructions prevail.
        </P>
        <H2>What this page does not cover</H2>
        <P>
          This primer does not discuss purity, certificates, testing, manufacture, or any quality claim. It does not give dosing, health, cosmetic, or veterinary advice, and it does not describe use in people or animals. Findings from cell-culture papers are not claims about the catalogue item.
        </P>
        <H2>References</H2>
        <OL>
          <li>Pickart L, Thaler MM. Tripeptide in human serum which prolongs survival of normal liver cells and stimulates growth in neoplastic liver. Nature: New Biology. 1973;243(124):85–87. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/4349963/" external>4349963</A>.</li>
          <li>Schlesinger DH, Pickart L, Thaler MM. Growth-modulating serum tripeptide is glycyl-histidyl-lysine. Experientia. 1977;33(3):324–325. DOI: <A href="https://doi.org/10.1007/bf02002806" external>10.1007/bf02002806</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/858356/" external>858356</A>.</li>
          <li>Pickart L, Freedman JH, Loker WJ, Peisach J, Perkins CM, Stenkamp RE, Weinstein B. Growth-modulating plasma tripeptide may function by facilitating copper uptake into cells. Nature. 1980;288(5792):715–717. DOI: <A href="https://doi.org/10.1038/288715a0" external>10.1038/288715a0</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/7453802/" external>7453802</A>.</li>
          <li>Maquart FX, Pickart L, Laurent M, Gillery P, Monboisse JC, Borel JP. Stimulation of collagen synthesis in fibroblast cultures by the tripeptide-copper complex glycyl-L-histidyl-L-lysine-Cu2+. FEBS Letters. 1988;238(2):343–346. DOI: <A href="https://doi.org/10.1016/0014-5793(88)80509-x" external>10.1016/0014-5793(88)80509-x</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/3169264/" external>3169264</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials referenced are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis, or therapeutic use. Not for human or veterinary use, and not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const tb500: GuideContent = {
  slug: "what-is-tb-500",
  title: "What is TB-500?",
  description: "TB-500 is a catalogue name for a synthetic thymosin beta-4 fragment used in laboratory actin-binding and cell-culture assays. Research-use-only primer.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/compounds/bpc-157", text: "BPC-157 compound profile" },
          { href: "/research-hub/guides/what-is-ghk-cu", text: "What is GHK-Cu?" },
          { href: "/products/glow", text: "GLOW blend, which includes TB-500" },
          { href: "/shop/thymosins-peptide-fragments", text: "Thymosins & Peptide Fragments" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is TB-500?", "A concise, literature-based introduction to TB-500 as a synthetic fragment related to thymosin beta-4, and to how that fragment differs from the full-length protein, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        TB-500 is a catalogue name for a synthetic peptide described as a fragment of thymosin beta-4, not a formal name for the full-length protein. Thymosin beta-4 is a 43-amino-acid peptide that binds monomeric actin (G-actin) in a one-to-one complex and can inhibit actin polymerisation in vitro. A central motif (residues 17–22, LKKTET, sometimes written LKKTETQ) is part of that actin-binding site, but the N-terminal region also contributes. Findings reported for the 43-residue protein should not be assumed to apply automatically to a fragment, or the reverse. This page is literature-based laboratory education only. The material is not for human or veterinary use.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Catalogue name: TB-500, listed as a thymosin beta-4 fragment reference peptide</li>
          <li>Related full-length protein in the literature: thymosin beta-4 (43 amino acids)</li>
          <li>Reported molecular context: G-actin binding and sequestration; a central actin-binding motif around residues 17–22</li>
          <li>Evidence discussed here: Peer-reviewed biochemical and cell-culture literature, mainly on full-length thymosin beta-4 and on short motif peptides</li>
          <li>Catalogue sizes listed on the <A href="/products/tb-500">TB-500 product page</A>: standalone TB-500 in 10 mg; a separate <A href="/products/bpc-tb500">BPC-157 / TB-500 Mix</A> in 10 mg blend and 20 mg blend, each as a lyophilised solid</li>
        </UL>
        <H2>Naming: fragment versus full-length protein</H2>
        <P>
          Thymosin beta-4 was characterised as an acidic peptide of about 5 kDa and 43 amino acids. In 1991, Safer, Elzinga and Nachmias showed that it was indistinguishable from a platelet peptide then called Fx, and that it formed a 1:1 complex with actin monomers and inhibited salt-induced polymerisation.
        </P>
        <P>
          TB-500 is not a formal non-proprietary name for that 43-residue protein. In research-chemical catalogues, including this one, it is used for a synthetic fragment related to thymosin beta-4. The live product page describes the standalone item as a thymosin beta-4 fragment reference peptide. This primer does not state a sequence for the catalogue item, and it does not treat TB-500 and full-length thymosin beta-4 as interchangeable.
        </P>
        <H2>Actin binding in the published literature</H2>
        <P>
          Van Troys and colleagues mapped the actin-binding site on chemically synthesised full-length thymosin beta-4 variants. They reported two contributing regions: an N-terminal segment (residues 1–16) that needs to adopt an alpha helix for binding, and a hexapeptide motif at residues 17–22. Lysine 18, within that motif, was among the residues implicated in contacting actin. Because the N-terminal helix is part of the reported binding site, a short motif peptide and the full-length protein are not the same experimental reagent.
        </P>
        <P>
          Separately, Philp and colleagues used full-length thymosin beta-4, proteolytic fragments, and synthetic peptides in cultured human umbilical-vein endothelial cell migration and adhesion assays. In those assays, a seven-amino-acid actin-binding motif was required for the activity they measured; peptides lacking any part of the motif were inactive. This page reports that motif-mapping result only. It does not treat those assays as evidence of a therapeutic or physiological effect in people or animals.
        </P>
        <H2>Typical in-vitro assay contexts</H2>
        <P>
          Laboratory work in this area commonly uses:
        </P>
        <UL>
          <li>Actin-binding or actin-sequestering assays, such as native-gel complex formation or polymerisation assays with monomeric actin</li>
          <li>Structure–activity comparisons of full-length thymosin beta-4, site-directed variants, and short motif peptides</li>
          <li>Cell-culture migration or adhesion assays, where the identity of the peptide (full-length versus fragment) should be stated in the methods</li>
        </UL>
        <P>
          A fragment should be compared with the full-length protein only when that comparison is the point of the experiment.
        </P>
        <H2>The BPC-157 / TB-500 mix, in context</H2>
        <P>
          The catalogue also lists a combined BPC-157 / TB-500 Mix, in 10 mg blend and 20 mg blend vials, as a lyophilised solid. The mix simply places two different research peptides in one preparation. BPC-157 is a separate compound; the literature does not assign it a single canonical receptor. See the existing <A href="/research-hub/guides/bpc-157-mechanism-of-action">BPC-157 Mechanism of Action</A> guide. This page does not claim any combined activity, synergy, or advantage for the mix.
        </P>
        <H2>Laboratory handling</H2>
        <P>
          Standalone TB-500 and the mix are listed as lyophilised solids. In general laboratory practice, lyophilised peptides are kept dry, protected from moisture and unnecessary light, and reconstituted in a suitable aqueous solvent shortly before use in an assay. Repeated freeze–thaw of working solutions is usually avoided. This page does not set storage temperatures, shelf life, or solution-stability periods. For general laboratory practice, see the existing <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A> and <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>.
        </P>
        <H2>What this page does not cover</H2>
        <P>
          This primer does not discuss purity, certificates, testing, manufacture, or any quality claim. It does not give dosing, health, or veterinary advice, and it does not describe use in people or animals. It does not treat findings obtained with full-length thymosin beta-4 as results for the catalogue fragment.
        </P>
        <H2>References</H2>
        <OL>
          <li>Safer D, Elzinga M, Nachmias VT. Thymosin beta 4 and Fx, an actin-sequestering peptide, are indistinguishable. The Journal of Biological Chemistry. 1991;266(7):4029–4032. DOI: <A href="https://doi.org/10.1016/s0021-9258(20)64278-8" external>10.1016/s0021-9258(20)64278-8</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/1999398/" external>1999398</A>.</li>
          <li>Van Troys M, Dewitte D, Goethals M, Carlier MF, Vandekerckhove J, Ampe C. The actin binding site of thymosin beta 4 mapped by mutational analysis. The EMBO Journal. 1996;15(2):201–210. DOI: <A href="https://doi.org/10.1002/j.1460-2075.1996.tb00350.x" external>10.1002/j.1460-2075.1996.tb00350.x</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/8617195/" external>8617195</A>.</li>
          <li>Philp D, Huff T, Gho YS, Hannappel E, Kleinman HK. The actin binding site on thymosin beta4 promotes angiogenesis. The FASEB Journal. 2003;17(14):2103–2105. DOI: <A href="https://doi.org/10.1096/fj.03-0121fje" external>10.1096/fj.03-0121fje</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/14500546/" external>14500546</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials referenced are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis, or therapeutic use. Not for human or veterinary use, and not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

const motsC: GuideContent = {
  slug: "what-is-mots-c",
  title: "What is MOTS-c?",
  description: "MOTS-c is a 16-amino-acid mitochondrial-derived peptide studied in in-vitro AMPK signalling and nuclear gene-expression assays. Research-use-only primer.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    relatedGuides: (
      <RelatedResearch
        items={[
          { href: "/products/ss-31", text: "SS-31, a mitochondria-targeted research peptide" },
          { href: "/products/humanin", text: "Humanin, a 24-amino-acid mitochondrial-derived research peptide" },
          { href: "/research-hub/guides/what-is-a-peptide", text: "What is a peptide?" },
          { href: "/shop/mitochondrial-research", text: "Mitochondrial & Redox Research" },
        ]}
      />
    ),
    hero: hero("RESEARCH PRIMER", "What is MOTS-c?", "A concise, literature-based introduction to MOTS-c, a 16-amino-acid peptide encoded by a short open reading frame in mitochondrial 12S rRNA, for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        MOTS-c (mitochondrial open-reading-frame of the twelve S rRNA type-c) is a 16-amino-acid mitochondrial-derived <A href="/research-hub/glossary/peptide">peptide</A> encoded by a short open reading frame in the mitochondrial 12S rRNA gene. In cultured-cell studies it has been examined as a mitochondrially encoded signalling peptide. Reported cellular work describes effects on folate-cycle and AMPK-related readouts, and, under metabolic stress, translocation of the peptide to the nucleus with changes in nuclear gene expression. This page summarises those mechanism and assay findings only. It does not discuss use in people or animals.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Compound: MOTS-c (mitochondrial open-reading-frame of the twelve S rRNA type-c)</li>
          <li>Class: Mitochondrial-derived peptide (16 amino acids)</li>
          <li>Reported cellular context: Folate-cycle and AMPK-related assays; stress-dependent nuclear translocation and nuclear gene-expression assays</li>
          <li>Evidence discussed here: Peer-reviewed cell-culture and molecular literature</li>
          <li>Catalogue sizes listed on the <A href="/products/mots-c">MOTS-c product page</A>: 10 mg and 40 mg, as a lyophilised solid</li>
        </UL>
        <H2>Origin and naming</H2>
        <P>
          Lee and colleagues reported a short open reading frame of 51 base pairs within human mitochondrial 12S rRNA that translates into a 16-amino-acid peptide, which they named MOTS-c. They noted that translation of this sequence uses the standard genetic code in the cytoplasm: the mitochondria-specific genetic code would produce adjacent start and stop signals. The catalogue name on this site is MOTS-c.
        </P>
        <H2>What published cell-culture studies report</H2>
        <P>
          In cellular experiments reported with the discovery paper, MOTS-c was described as acting on the folate cycle and the linked de novo purine biosynthesis pathway, with downstream AMPK activation as a measured readout. Those observations belong to cultured-cell and biochemical assays. This page does not extend them to metabolic disease, body weight, or any effect in people or animals.
        </P>
        <P>
          A later study by Kim, Son, Benayoun and Lee examined MOTS-c in cultured cells, including HEK293 cells, under metabolic stress (glucose restriction, serum deprivation, or an oxidative challenge). In that work, the peptide translocated to the nucleus in an AMPK-dependent manner. In the nucleus it was reported to influence expression of a range of genes, including some associated with antioxidant response elements, and to interact with stress-responsive transcription factors such as NFE2L2/NRF2. The translocation was transient in the time courses they reported.
        </P>
        <H2>Typical in-vitro assay contexts</H2>
        <P>
          Laboratories that work with MOTS-c typically do so in cultured-cell systems, for example:
        </P>
        <UL>
          <li>AMPK or related signalling assays (for instance phosphorylation or pathway readouts in cultured cells)</li>
          <li>Metabolic-stress protocols in cell lines such as HEK293, with subcellular fractionation or immunofluorescence to follow nuclear translocation</li>
          <li>Nuclear gene-expression assays, including reporters or transcript measurements linked to antioxidant response elements</li>
        </UL>
        <P>
          Assay conditions should be taken from the methods of the papers being followed, not from this primer.
        </P>
        <H2>Laboratory handling</H2>
        <P>
          MOTS-c is listed in the catalogue as a lyophilised solid. In general laboratory practice, lyophilised peptides are kept dry, protected from moisture and unnecessary light, and reconstituted in a suitable aqueous solvent shortly before use in an assay. Repeated freeze–thaw of working solutions is usually avoided. This page does not set storage temperatures, shelf life, or solution-stability periods. For general laboratory practice, see the existing <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A> and <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A>.
        </P>
        <H2>What this page does not cover</H2>
        <P>
          This primer does not discuss purity, certificates, testing, manufacture, or any quality claim. It does not give dosing, health, or veterinary advice. It does not summarise animal or human metabolic studies, and it does not describe use in people or animals. Cell-culture findings are not claims about the catalogue item.
        </P>
        <H2>References</H2>
        <OL>
          <li>Lee C, Zeng J, Drew BG, Sallam T, Martin-Montalvo A, Wan J, Kim SJ, Mehta H, Hevener AL, de Cabo R, Cohen P. The mitochondrial-derived peptide MOTS-c promotes metabolic homeostasis and reduces obesity and insulin resistance. Cell Metabolism. 2015;21(3):443–454. DOI: <A href="https://doi.org/10.1016/j.cmet.2015.02.009" external>10.1016/j.cmet.2015.02.009</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/25738459/" external>25738459</A>.</li>
          <li>Kim KH, Son JM, Benayoun BA, Lee C. The mitochondrial-encoded peptide MOTS-c translocates to the nucleus to regulate nuclear gene expression in response to metabolic stress. Cell Metabolism. 2018;28(3):516–524.e7. DOI: <A href="https://doi.org/10.1016/j.cmet.2018.06.008" external>10.1016/j.cmet.2018.06.008</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/29983246/" external>29983246</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials referenced are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis, or therapeutic use. Not for human or veterinary use, and not a medicine, food or dietary supplement.
        </P>
      </Prose>
    ),
  }),
};

export const peptidePrimerRegistry: readonly GuideContent[] = [ghkCu, tb500, motsC];
