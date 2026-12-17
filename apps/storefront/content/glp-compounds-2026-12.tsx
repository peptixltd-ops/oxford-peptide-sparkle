// @ts-nocheck -- same convention as the other content clusters
/**
 * GLP-family compound monographs (retatrutide, tirzepatide, semaglutide), compliance rewrite published 4 Dec 2026.
 * Research use only. Text is the approved draft from /workspace/orp/content-expansion-2026-12-04/drafts/01-03.
 * Citations link to the numbered reference list; DOI and PMID links are plain string attributes.
 */
import type { ReactNode } from "react";
import type { CompoundLayoutProps } from "@/components/knowledge/compound-layout";

function P({ children }: { children: ReactNode }) {
  return <p className="text-sm leading-relaxed text-navy-deep/90">{children}</p>;
}
function Prose({ children }: { children: ReactNode }) {
  return <div className="space-y-4">{children}</div>;
}
function H3({ children }: { children: ReactNode }) {
  return <h3 className="text-[11px] font-bold tracking-widest text-navy-deep/70 uppercase">{children}</h3>;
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
/** Numbered citation marker: renders [1] or [2, 5] with each number linking to its reference entry. */
function Cite({ ns }: { ns: number[] }) {
  return (
    <span>
      {"["}
      {ns.map((n, i) => (
        <span key={n}>
          {i > 0 ? ", " : ""}
          <a className="underline underline-offset-2" href={"#ref-" + n}>{n}</a>
        </span>
      ))}
      {"]"}
    </span>
  );
}

const PUBLISHED = "2026-12-04";


const retatrutide_FAQS = [
  {
    "question": "Is retatrutide sold for use in people?",
    "answer": "No. It is supplied strictly as a laboratory reference material for in-vitro research. It is not a medicine and is not for human or animal use."
  },
  {
    "question": "Which receptors does it act on?",
    "answer": "The literature describes agonism at GLP-1R, GIPR and GCGR. Relative activity at each receptor depends on the assay system [1]."
  },
  {
    "question": "Which readouts are common?",
    "answer": "cAMP accumulation, receptor-binding displacement and, increasingly, β-arrestin recruitment [3, 7]."
  },
  {
    "question": "How should it be stored?",
    "answer": "Lyophilised at −20 °C, desiccated and protected from light. Divide reconstituted material into single-use aliquots [9]."
  },
  {
    "question": "Where can I read the batch certificate?",
    "answer": "On our COA page, matched by batch number."
  },
  {
    "question": "Is the evidence base complete?",
    "answer": "No. Most primary data come from the developing sponsor. Independent replication of in-vitro pharmacology is still limited."
  },
  {
    "question": "Which laboratory assays is it used in?",
    "answer": "Functional cAMP assays and binding-displacement assays at recombinant human GLP-1R, GIPR and GCGR, plus calcium mobilisation or β-arrestin readouts for signalling-bias studies, and HPLC and mass-spectrometry reference work."
  },
  {
    "question": "How does it differ from tirzepatide and semaglutide in an assay?",
    "answer": "Semaglutide is a GLP-1R single agonist, tirzepatide is a GIPR and GLP-1R dual agonist, and retatrutide is described as a GLP-1R, GIPR and GCGR triple agonist. Use one cell line per receptor to separate the contributions [1]."
  }
];
const retatrutide_META = {
  "slug": "retatrutide",
  "title": "Retatrutide (LY3437943)",

  "path": "/compounds/retatrutide",
  "shortDescription": "Laboratory reference for retatrutide (LY3437943): GLP-1, GIP and glucagon receptor agonist, cAMP assay context, handling, analytical testing, references.",
  "aliases": [
    "LY3437943"
  ],
  "molecularFormula": null,
  "molecularWeight": null,
  "cas": "2381089-83-2",
  "datePublished": "2026-09-02",
  "dateModified": "2026-12-04"
} as const;

function retatrutide(): CompoundLayoutProps {
  return {
    name: "Retatrutide",
    eyebrow: "COMPOUND PROFILE",
    aliases: "LY3437943",
    quickDefinition: "Retatrutide is a synthetic peptide that is described in the primary literature as an agonist of three related class B G protein-coupled receptors: the glucagon-like peptide-1 receptor (GLP-1R), the glucose-dependent insulinotropic polypeptide receptor (GIPR) and the glucagon receptor (GCGR). Because a single molecule engages all three, it is used as a reference ligand in multi-receptor pharmacology, where the question is how one peptide distributes its activity across a receptor family that shares downstream signalling.",
    identity: <Prose><P><em>{"UK Research Use Only. Educational reference for qualified in-vitro laboratory research. Not a medicine. Not for human or animal consumption, diagnosis, or therapeutic use."}</em></P><H3>{"At a glance"}</H3><UL><li>{"Class: synthetic acylated peptide, GLP-1R / GIPR / GCGR agonist (literature)"}</li><li>{"Developmental code: LY3437943"}</li><li>{"CAS number: 2381089-83-2"}</li><li>{"Format: lyophilised solid"}</li><li>{"Molecular formula and mass: see the batch certificate of analysis"}</li><li><strong>{"Catalogue listing: "}</strong><A href={"/products/retatrutide"}>{"retatrutide research peptide (RT GLP), UK supply"}</A></li></UL></Prose>,
    overview: <Prose><P>{"Retatrutide is a synthetic peptide that is described in the primary literature as an agonist of three related class B G protein-coupled receptors: the glucagon-like peptide-1 receptor (GLP-1R), the glucose-dependent insulinotropic polypeptide receptor (GIPR) and the glucagon receptor (GCGR). Because a single molecule engages all three, it is used as a reference ligand in multi-receptor pharmacology, where the question is how one peptide distributes its activity across a receptor family that shares downstream signalling "}<Cite ns={[1, 2]} />{"."}</P><P>{"In the discovery paper, cell-based assays reported balanced activity at GCGR and GLP-1R and greater activity at GIPR "}<Cite ns={[1]} />{". That is a useful detail for assay design: a reading taken in a cell line that expresses only one of the three receptors reflects that receptor alone, and should not be generalised to the others. This page is written for people designing and interpreting such assays. It does not discuss use in people or animals."}</P></Prose>,
    mechanism: <Prose><P>{"All three target receptors couple mainly to Gαs. Agonist binding activates adenylyl cyclase and raises intracellular cyclic AMP (cAMP), which is the readout most receptor-pharmacology laboratories use for potency and efficacy measurements "}<Cite ns={[3]} />{"."}</P><UL><li><strong>{"GLP-1R."}</strong>{" A cryo-EM structure of the activated receptor bound to a peptide agonist and Gs shows how the peptide's N-terminal region enters the transmembrane core, while the C-terminal region engages the extracellular domain "}<Cite ns={[4]} />{"."}</li><li><strong>{"GCGR."}</strong>{" A crystal structure of the human glucagon receptor transmembrane region describes the ligand-binding pocket and the features that distinguish it from GLP-1R "}<Cite ns={[5]} />{"."}</li><li><strong>{"Shared recognition."}</strong>{" Structural work on a related dual- and multi-receptor peptide at GIPR, GLP-1R and GCGR describes how a single sequence can be accommodated by three binding pockets "}<Cite ns={[2, 6]} />{"."}</li><li><strong>{"Signalling bias."}</strong>{" Reduced β-arrestin recruitment at glucagon-family receptors has been reported to prolong cAMP signalling in cells, which is one reason G-protein and β-arrestin readouts are often run side by side "}<Cite ns={[7]} />{"."}</li></UL><P>{"Retatrutide carries a fatty-acid modification. Fatty-acid acylation is a recognised way to promote reversible binding to serum albumin, and the principle was characterised for acylated peptides in classic binding studies "}<Cite ns={[8]} />{". For bench work this means serum or albumin in an assay buffer can change the apparent potency of an acylated peptide, so the buffer should always be recorded with the result."}</P></Prose>,
    storage: <Prose><P>{"Supplied as a lyophilised solid. General practice for acylated peptides, consistent with the published stability literature "}<Cite ns={[9]} />{":"}</P><UL><li>{"Store the sealed vial at −20 °C, desiccated and protected from light."}</li><li>{"Allow the sealed vial to reach room temperature before opening, to limit condensation on the powder."}</li><li>{"Plan the experiment so that reconstituted material is divided into single-use aliquots, labelled with peptide, concentration, batch, date and analyst. Repeated freeze-thaw cycles are best avoided "}<Cite ns={[9]} />{"."}</li><li>{"Use low-binding tubes and tips. Peptides at low concentration can be lost to plastic and glass surfaces, which affects measured concentrations "}<Cite ns={[10]} />{"."}</li><li>{"Choose the diluent and any buffer additive according to the method being followed. Our "}<A href={"/research-hub/guides/laboratory-reconstitution-guide"}>{"Laboratory Reconstitution Guide"}</A>{" and "}<A href={"/research-hub/guides/laboratory-storage-guide"}>{"Laboratory Storage Guide"}</A>{" cover the general method."}</li></UL></Prose>,
    laboratoryMethodology: <Prose><P>{"Oxford Research Peptides supplies retatrutide as "}<strong>{"Purity ≥99% (HPLC Verified)"}</strong>{" and "}<strong>{"UK Manufactured"}</strong>{". A batch certificate of analysis is the document that ties those claims to a specific vial."}</P><UL><li><strong>{"Purity by reversed-phase HPLC."}</strong>{" UV detection at 214 nm is the usual wavelength for the peptide bond. Purity is reported as a peak-area percentage, which should be read together with the method (column, gradient, run time). See "}<A href={"/research-hub/guides/peptide-purity-testing-explained"}>{"What is HPLC purity analysis?"}</A>{"."}</li><li><strong>{"Identity by mass spectrometry."}</strong>{" Because the molecule is acylated, the observed mass should be compared with the theoretical value for the exact structure, not for the unmodified backbone. Confirm the formula and average mass against the batch COA."}</li><li><strong>{"Reading the certificate."}</strong>{" Check the batch number on the vial matches the batch number on the COA. See "}<A href={"/research-hub/guides/how-to-read-a-coa"}>{"How to read a COA"}</A>{" and our "}<A href={"/coas"}>{"certificates of analysis"}</A>{" page."}</li></UL>
<H3>{"Common laboratory applications"}</H3>
<UL><li>{"Functional cAMP concentration-response assays at recombinant human GLP-1R, GIPR and GCGR, usually expressed in HEK293 or CHO cells."}</li><li>{"Radioligand or fluorescent displacement binding at each of the three receptors."}</li><li>{"Orthogonal readouts, such as calcium mobilisation and β-arrestin recruitment, for signalling-bias studies."}</li><li>{"Reference material for reversed-phase HPLC identity and purity methods and for mass-spectrometry confirmation of intact mass."}</li></UL>
<H3>{"How it compares in an assay"}</H3>
<UL><li><A href={"/compounds/semaglutide"}>{"Semaglutide"}</A>{": single agonist, GLP-1R only. The usual single-receptor reference."}</li><li><A href={"/compounds/tirzepatide"}>{"Tirzepatide"}</A>{": dual agonist, GIPR and GLP-1R. The dual-receptor benchmark."}</li><li><strong>{"Retatrutide"}</strong>{": triple agonist, GLP-1R, GIPR and GCGR. The triple-receptor reference."}</li></UL>
<P>{"Match the receptor construct, cell line and readout to the primary paper when comparing results, and use one cell line per receptor to separate the contributions."}</P>
<H3>{"Open questions in the literature"}</H3>
<UL><li>{"How much each of the three receptors contributes to the overall signal in a given cell system."}</li><li>{"Longer-term receptor adaptation, such as desensitisation, in cell models."}</li><li>{"Cross-laboratory reproducibility of relative potency values across assay platforms."}</li></UL>
</Prose>,
    faqs: <Prose><P><strong>{"Is retatrutide sold for use in people?"}</strong>{" No. It is supplied strictly as a laboratory reference material for in-vitro research. It is not a medicine and is not for human or animal use."}</P><P><strong>{"Which receptors does it act on?"}</strong>{" The literature describes agonism at GLP-1R, GIPR and GCGR. Relative activity at each receptor depends on the assay system "}<Cite ns={[1]} />{"."}</P><P><strong>{"Which readouts are common?"}</strong>{" cAMP accumulation, receptor-binding displacement and, increasingly, β-arrestin recruitment "}<Cite ns={[3, 7]} />{"."}</P><P><strong>{"How should it be stored?"}</strong>{" Lyophilised at −20 °C, desiccated and protected from light. Divide reconstituted material into single-use aliquots "}<Cite ns={[9]} />{"."}</P><P><strong>{"Where can I read the batch certificate?"}</strong>{" On our "}<A href={"/coas"}>{"COA page"}</A>{", matched by batch number."}</P><P><strong>{"Is the evidence base complete?"}</strong>{" No. Most primary data come from the developing sponsor. Independent replication of in-vitro pharmacology is still limited."}</P>
<P><strong>{"Which laboratory assays is it used in?"}</strong>{" Functional cAMP assays and binding-displacement assays at recombinant human GLP-1R, GIPR and GCGR, plus calcium mobilisation or β-arrestin readouts for signalling-bias studies, and HPLC and mass-spectrometry reference work."}</P>
<P><strong>{"How does it differ from tirzepatide and semaglutide in an assay?"}</strong>{" Semaglutide is a GLP-1R single agonist, tirzepatide is a GIPR and GLP-1R dual agonist, and retatrutide is described as a GLP-1R, GIPR and GCGR triple agonist. Use one cell line per receptor to separate the contributions "}<Cite ns={[1]} />{"."}</P>
</Prose>,
    references: <OL><li id={"ref-1"}>{"Coskun T, Urva S, Roell WC, et al. Cell Metabolism. 2022;34(9):1234-1247."}{" DOI: "}<A href={"https://doi.org/10.1016/j.cmet.2022.07.013"} external>{"10.1016/j.cmet.2022.07.013"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/35985340/"} external>{"35985340"}</A>{"."}</li><li id={"ref-2"}>{"Zhao F, Zhou Q, Cong Z, et al. Structural insights into multiplexed pharmacological actions of tirzepatide and peptide 20 at the GIP, GLP-1 or glucagon receptors. Nature Communications. 2022;13:1057."}{" DOI: "}<A href={"https://doi.org/10.1038/s41467-022-28683-0"} external>{"10.1038/s41467-022-28683-0"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/35217653/"} external>{"35217653"}</A>{"."}</li><li id={"ref-3"}>{"de Graaf C, Donnelly D, Wootten D, et al. Glucagon-like peptide-1 and its class B G protein-coupled receptors: a long march to therapeutic successes. Pharmacological Reviews. 2016;68(4):954-1013."}{" DOI: "}<A href={"https://doi.org/10.1124/pr.115.011395"} external>{"10.1124/pr.115.011395"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/27736833/"} external>{"27736833"}</A>{"."}</li><li id={"ref-4"}>{"Zhang Y, Sun B, Feng D, et al. Cryo-EM structure of the activated GLP-1 receptor in complex with a G protein. Nature. 2017;546(7657):248-253."}{" DOI: "}<A href={"https://doi.org/10.1038/nature22394"} external>{"10.1038/nature22394"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/28538729/"} external>{"28538729"}</A>{"."}</li><li id={"ref-5"}>{"Siu FY, He M, de Graaf C, et al. Structure of the human glucagon class B G-protein-coupled receptor. Nature. 2013;499(7459):444-449."}{" DOI: "}<A href={"https://doi.org/10.1038/nature12393"} external>{"10.1038/nature12393"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/23863937/"} external>{"23863937"}</A>{"."}</li><li id={"ref-6"}>{"Sun B, Willard FS, Feng D, et al. Structural determinants of dual incretin receptor agonism by tirzepatide. PNAS. 2022;119(13):e2116506119."}{" DOI: "}<A href={"https://doi.org/10.1073/pnas.2116506119"} external>{"10.1073/pnas.2116506119"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/35333651/"} external>{"35333651"}</A>{"."}</li><li id={"ref-7"}>{"Jones B, McGlone ER, Fang Z, et al. Genetic and biased agonist-mediated reductions in β-arrestin recruitment prolong cAMP signaling at glucagon family receptors. Journal of Biological Chemistry. 2021;296:100133."}{" DOI: "}<A href={"https://doi.org/10.1074/jbc.RA120.016334"} external>{"10.1074/jbc.RA120.016334"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/33268378/"} external>{"33268378"}</A>{"."}</li><li id={"ref-8"}>{"Kurtzhals P, Havelund S, Jonassen I, et al. Albumin binding of insulins acylated with fatty acids: characterization of the ligand-protein interaction and correlation between binding affinity and timing of the insulin effect in vivo. Biochemical Journal. 1995;312(Pt 3):725-731."}{" DOI: "}<A href={"https://doi.org/10.1042/bj3120725"} external>{"10.1042/bj3120725"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/8554512/"} external>{"8554512"}</A>{"."}</li><li id={"ref-9"}>{"Manning MC, Chou DK, Murphy BM, Payne RW, Katayama DS. Stability of protein pharmaceuticals: an update. Pharmaceutical Research. 2010;27(4):544-575."}{" DOI: "}<A href={"https://doi.org/10.1007/s11095-009-0045-6"} external>{"10.1007/s11095-009-0045-6"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/20143256/"} external>{"20143256"}</A>{"."}</li><li id={"ref-10"}>{"Goebel-Stengel M, Stengel A, Taché Y, Reeve JR. The importance of using the optimal plasticware and glassware in studies involving peptides. Analytical Biochemistry. 2011;414(1):38-46."}{" DOI: "}<A href={"https://doi.org/10.1016/j.ab.2011.02.009"} external>{"10.1016/j.ab.2011.02.009"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/21315060/"} external>{"21315060"}</A>{"."}</li></OL>,
    relatedGuides: <Prose><UL><li><A href={"/research-hub/guides/triple-agonists-explained"}>{"Triple agonists explained"}</A>{" · "}<A href={"/research-hub/guides/glp-1-receptor-explained"}>{"GLP-1 receptor"}</A>{" · "}<A href={"/research-hub/guides/gip-receptor-explained"}>{"GIP receptor"}</A>{" · "}<A href={"/research-hub/guides/glucagon-receptor-explained"}>{"Glucagon receptor"}</A></li><li><A href={"/compounds/tirzepatide"}>{"Tirzepatide"}</A>{" · "}<A href={"/compounds/semaglutide"}>{"Semaglutide"}</A>{" (comparative pharmacology)"}</li><li><A href={"/products/retatrutide"}>{"Retatrutide product page"}</A>{" · "}<A href={"/shop"}>{"Shop"}</A></li></UL></Prose>,
    relatedProducts: <section className="bg-white border border-navy-deep/10 p-6 md:p-8"><div className="text-[10px] font-bold tracking-widest text-gold mb-3">RESEARCH USE ONLY</div><Prose><P>{"For in-vitro laboratory research use only. Not for human or animal consumption, diagnosis, or therapeutic use. Not a medicine, food or dietary supplement."}</P><P><strong>{"Catalogue entry:"}</strong>{" "}<A href={"/products/retatrutide"}>{"Retatrutide research peptide product page"}</A></P></Prose></section>,
    lastUpdated: "2026-12-04",
  };
}

const tirzepatide_FAQS = [
  {
    "question": "Is tirzepatide for use in people?",
    "answer": "No. It is supplied strictly as a laboratory reference material for in-vitro research."
  },
  {
    "question": "What is the difference between tirzepatide and a GLP-1R-only peptide in an assay?",
    "answer": "Tirzepatide is active at both GIPR and GLP-1R; a GLP-1R-only peptide is not active at GIPR. Use cells expressing each receptor individually to separate the two contributions [2]."
  },
  {
    "question": "Which readouts are common?",
    "answer": "cAMP accumulation, β-arrestin recruitment and receptor-binding displacement [2]."
  },
  {
    "question": "How is it stored?",
    "answer": "Lyophilised at −20 °C, desiccated and protected from light; aliquot after reconstitution [7]."
  },
  {
    "question": "Does the page give any instructions for people?",
    "answer": "No. It contains no human or animal use information."
  },
  {
    "question": "How does it differ from semaglutide and retatrutide in an assay?",
    "answer": "Semaglutide is a GLP-1R single agonist, tirzepatide is a GIPR and GLP-1R dual agonist, and retatrutide is described as a GLP-1R, GIPR and GCGR triple agonist. Use one cell line per receptor to separate the contributions [2]."
  }
];
const tirzepatide_META = {
  "slug": "tirzepatide",
  "title": "Tirzepatide",

  "path": "/compounds/tirzepatide",
  "shortDescription": "Laboratory reference for tirzepatide: dual GIP and GLP-1 receptor agonist, structure, cAMP and β-arrestin assays, handling, analytical testing, references.",
  "aliases": [
    "LY3298176"
  ],
  "molecularFormula": "C225H348N48O68",
  "molecularWeight": "4813.53",
  "cas": "2023788-19-2",
  "datePublished": "2026-11-05",
  "dateModified": "2026-12-04"
} as const;

function tirzepatide(): CompoundLayoutProps {
  return {
    name: "Tirzepatide",
    eyebrow: "COMPOUND PROFILE",
    aliases: "LY3298176",
    quickDefinition: "Tirzepatide is a synthetic 39-residue peptide that agonises two class B G protein-coupled receptors, GIPR and GLP-1R. It is built on a GIP-like sequence with α-aminoisobutyric acid (Aib) substitutions at positions 2 and 13 and a fatty diacid attached through a linker to the lysine at position 20. The molecular formula given in PubChem is C225H348N48O68 (average mass about 4813 g/mol). Researchers use it as a reference ligand for dual-incretin receptor pharmacology and for comparison with single-receptor GLP-1R peptides such as semaglutide.",
    identity: <Prose><P><em>{"UK Research Use Only. Educational reference for qualified in-vitro laboratory research. Not a medicine. Not for human or animal consumption, diagnosis, or therapeutic use."}</em></P><H3>{"At a glance"}</H3><UL><li>{"Class: synthetic 39-residue acylated peptide, GIPR / GLP-1R agonist"}</li><li>{"Developmental code: LY3298176"}</li><li>{"CAS number: 2023788-19-2"}</li><li>{"Molecular formula: C225H348N48O68 (PubChem)"}</li><li>{"Average mass: about 4813 g/mol"}</li><li>{"Format: lyophilised solid"}</li><li><strong>{"Catalogue listing: "}</strong><A href={"/products/tirz"}>{"tirzepatide research peptide, UK supply"}</A></li></UL></Prose>,
    overview: <Prose><P>{"Tirzepatide is a synthetic 39-residue peptide that agonises two class B G protein-coupled receptors, GIPR and GLP-1R. It is built on a GIP-like sequence with α-aminoisobutyric acid (Aib) substitutions at positions 2 and 13 and a fatty diacid attached through a linker to the lysine at position 20 "}<Cite ns={[1]} />{". The molecular formula given in PubChem is C225H348N48O68 (average mass about 4813 g/mol). Researchers use it as a reference ligand for dual-incretin receptor pharmacology and for comparison with single-receptor GLP-1R peptides such as "}<A href={"/compounds/semaglutide"}>{"semaglutide"}</A>{"."}</P></Prose>,
    mechanism: <Prose><UL><li><strong>{"Receptor activity is not symmetrical."}</strong>{" Cell-based work reported tirzepatide as an imbalanced agonist, with GIPR activity comparable to native GIP and weaker GLP-1R activity than native GLP-1 "}<Cite ns={[2]} />{"."}</li><li><strong>{"Biased signalling at GLP-1R."}</strong>{" In the same work, tirzepatide was reported to favour cAMP generation over β-arrestin recruitment at GLP-1R relative to the native ligand "}<Cite ns={[2]} />{". This is why many laboratories run a cAMP assay and a β-arrestin assay on the same cell line."}</li><li><strong>{"Structural basis."}</strong>{" Cryo-EM structures of tirzepatide bound to GIPR and GLP-1R describe how the one sequence is accommodated by both receptors "}<Cite ns={[3, 4]} />{"."}</li><li><strong>{"Downstream readout."}</strong>{" Both receptors couple mainly to Gαs and cAMP; the GLP-1R structure with Gs is the reference model for that interaction "}<Cite ns={[5]} />{"."}</li><li><strong>{"Acylation and albumin."}</strong>{" Fatty-acid acylation promotes reversible albumin binding, characterised in classic binding studies "}<Cite ns={[6]} />{". In vitro, serum albumin in the assay buffer can shift apparent potency, so record the buffer."}</li></UL></Prose>,
    storage: <Prose><UL><li>{"Lyophilised solid: −20 °C, desiccated and protected from light."}</li><li>{"Let the sealed vial equilibrate to room temperature before opening."}</li><li>{"Plan single-use aliquots with full labels (peptide, concentration, batch, date, analyst); avoid repeated freeze-thaw "}<Cite ns={[7]} />{"."}</li><li>{"Long-chain acylated peptides are surface-active; use low-binding plasticware and expect loss at low concentrations "}<Cite ns={[8]} />{"."}</li><li>{"See the "}<A href={"/research-hub/guides/laboratory-reconstitution-guide"}>{"Laboratory Reconstitution Guide"}</A>{" and "}<A href={"/research-hub/guides/laboratory-storage-guide"}>{"Laboratory Storage Guide"}</A>{"."}</li></UL></Prose>,
    laboratoryMethodology: <Prose><P>{"Supplied as "}<strong>{"Purity ≥99% (HPLC Verified)"}</strong>{" and "}<strong>{"UK Manufactured"}</strong>{"."}</P><UL><li><strong>{"RP-HPLC at 214 nm"}</strong>{" for peak-area purity; read it alongside the stated column and gradient. A size-exclusion run can be added to look for aggregation of an acylated peptide."}</li><li><strong>{"Mass spectrometry for identity."}</strong>{" Compare the observed mass with the theoretical mass for the acylated structure (about 4813 g/mol average)."}</li><li><strong>{"Batch matching."}</strong>{" Match the vial's batch number to the certificate: "}<A href={"/research-hub/guides/how-to-read-a-coa"}>{"How to read a COA"}</A>{", "}<A href={"/coas"}>{"COAs"}</A>{"."}</li></UL>
<H3>{"Common laboratory applications"}</H3>
<UL><li>{"Functional cAMP concentration-response assays at recombinant human GIPR and GLP-1R, usually expressed in HEK293 or CHO cells."}</li><li>{"Receptor-binding displacement and β-arrestin recruitment, run on the same cell line, for signalling-bias studies."}</li><li>{"Albumin controls: record the serum or albumin content of the assay buffer, because it can shift apparent potency of an acylated peptide."}</li><li>{"Reference material for reversed-phase HPLC identity and purity methods and for mass-spectrometry confirmation of intact mass."}</li></UL>
<H3>{"How it compares in an assay"}</H3>
<UL><li><A href={"/compounds/semaglutide"}>{"Semaglutide"}</A>{": single agonist, GLP-1R only. The usual single-receptor reference."}</li><li><strong>{"Tirzepatide"}</strong>{": dual agonist, GIPR and GLP-1R. The dual-receptor benchmark."}</li><li><A href={"/compounds/retatrutide"}>{"Retatrutide"}</A>{": triple agonist, GLP-1R, GIPR and GCGR. The triple-receptor reference."}</li></UL>
<H3>{"Open questions in the literature"}</H3>
<UL><li>{"The functional consequences of biased signalling at GLP-1R remain an active research question."}</li><li>{"Relative contribution of the GIPR and GLP-1R arms in a given cell system."}</li><li>{"Cross-laboratory reproducibility of relative potency values across assay platforms."}</li></UL>
</Prose>,
    faqs: <Prose><P><strong>{"Is tirzepatide for use in people?"}</strong>{" No. It is supplied strictly as a laboratory reference material for in-vitro research."}</P><P><strong>{"What is the difference between tirzepatide and a GLP-1R-only peptide in an assay?"}</strong>{" Tirzepatide is active at both GIPR and GLP-1R; a GLP-1R-only peptide is not active at GIPR. Use cells expressing each receptor individually to separate the two contributions "}<Cite ns={[2]} />{"."}</P><P><strong>{"Which readouts are common?"}</strong>{" cAMP accumulation, β-arrestin recruitment and receptor-binding displacement "}<Cite ns={[2]} />{"."}</P><P><strong>{"How is it stored?"}</strong>{" Lyophilised at −20 °C, desiccated and protected from light; aliquot after reconstitution "}<Cite ns={[7]} />{"."}</P><P><strong>{"Does the page give any instructions for people?"}</strong>{" No. It contains no human or animal use information."}</P>
<P><strong>{"How does it differ from semaglutide and retatrutide in an assay?"}</strong>{" Semaglutide is a GLP-1R single agonist, tirzepatide is a GIPR and GLP-1R dual agonist, and retatrutide is described as a GLP-1R, GIPR and GCGR triple agonist. Use one cell line per receptor to separate the contributions "}<Cite ns={[2]} />{"."}</P>
</Prose>,
    references: <OL><li id={"ref-1"}>{"Coskun T, Sloop KW, Loghin C, et al. Molecular Metabolism. 2018;18:3-14."}{" DOI: "}<A href={"https://doi.org/10.1016/j.molmet.2018.09.009"} external>{"10.1016/j.molmet.2018.09.009"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/30473097/"} external>{"30473097"}</A>{"."}</li><li id={"ref-2"}>{"Willard FS, Douros JD, Gabe MBN, et al. Tirzepatide is an imbalanced and biased dual GIP and GLP-1 receptor agonist. JCI Insight. 2020;5(17):e140532."}{" DOI: "}<A href={"https://doi.org/10.1172/jci.insight.140532"} external>{"10.1172/jci.insight.140532"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/32730231/"} external>{"32730231"}</A>{"."}</li><li id={"ref-3"}>{"Sun B, Willard FS, Feng D, et al. Structural determinants of dual incretin receptor agonism by tirzepatide. PNAS. 2022;119(13):e2116506119."}{" DOI: "}<A href={"https://doi.org/10.1073/pnas.2116506119"} external>{"10.1073/pnas.2116506119"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/35333651/"} external>{"35333651"}</A>{"."}</li><li id={"ref-4"}>{"Zhao F, Zhou Q, Cong Z, et al. Structural insights into multiplexed pharmacological actions of tirzepatide and peptide 20 at the GIP, GLP-1 or glucagon receptors. Nature Communications. 2022;13:1057."}{" DOI: "}<A href={"https://doi.org/10.1038/s41467-022-28683-0"} external>{"10.1038/s41467-022-28683-0"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/35217653/"} external>{"35217653"}</A>{"."}</li><li id={"ref-5"}>{"Zhang Y, Sun B, Feng D, et al. Cryo-EM structure of the activated GLP-1 receptor in complex with a G protein. Nature. 2017;546(7657):248-253."}{" DOI: "}<A href={"https://doi.org/10.1038/nature22394"} external>{"10.1038/nature22394"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/28538729/"} external>{"28538729"}</A>{"."}</li><li id={"ref-6"}>{"Kurtzhals P, Havelund S, Jonassen I, et al. Albumin binding of insulins acylated with fatty acids. Biochemical Journal. 1995;312(Pt 3):725-731."}{" DOI: "}<A href={"https://doi.org/10.1042/bj3120725"} external>{"10.1042/bj3120725"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/8554512/"} external>{"8554512"}</A>{"."}</li><li id={"ref-7"}>{"Manning MC, Chou DK, Murphy BM, Payne RW, Katayama DS. Stability of protein pharmaceuticals: an update. Pharmaceutical Research. 2010;27(4):544-575."}{" DOI: "}<A href={"https://doi.org/10.1007/s11095-009-0045-6"} external>{"10.1007/s11095-009-0045-6"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/20143256/"} external>{"20143256"}</A>{"."}</li><li id={"ref-8"}>{"Goebel-Stengel M, Stengel A, Taché Y, Reeve JR. The importance of using the optimal plasticware and glassware in studies involving peptides. Analytical Biochemistry. 2011;414(1):38-46."}{" DOI: "}<A href={"https://doi.org/10.1016/j.ab.2011.02.009"} external>{"10.1016/j.ab.2011.02.009"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/21315060/"} external>{"21315060"}</A>{"."}</li></OL>,
    relatedGuides: <Prose><UL><li><A href={"/research-hub/guides/gip-receptor-explained"}>{"GIP receptor"}</A>{" · "}<A href={"/research-hub/guides/glp-1-receptor-explained"}>{"GLP-1 receptor"}</A>{" · "}<A href={"/research-hub/guides/incretin-effect-explained"}>{"Incretin effect"}</A>{" · "}<A href={"/research-hub/guides/albumin-binding-half-life-extension"}>{"Albumin binding and half-life extension"}</A></li><li><A href={"/compounds/retatrutide"}>{"Retatrutide"}</A>{" · "}<A href={"/compounds/semaglutide"}>{"Semaglutide"}</A>{" · "}<A href={"/products/tirz"}>{"Tirzepatide product page"}</A>{" · "}<A href={"/"}>{"research peptides UK"}</A></li><li>{"Glossary: "}<A href={"/research-hub/glossary/biased-agonism"}>{"biased agonism"}</A>{", "}<A href={"/research-hub/glossary/beta-arrestin"}>{"β-arrestin"}</A>{", "}<A href={"/research-hub/glossary/camp"}>{"cAMP"}</A></li></UL></Prose>,
    relatedProducts: <section className="bg-white border border-navy-deep/10 p-6 md:p-8"><div className="text-[10px] font-bold tracking-widest text-gold mb-3">RESEARCH USE ONLY</div><Prose><P>{"For in-vitro laboratory research use only. Not for human or animal consumption, diagnosis, or therapeutic use. Not a medicine, food or dietary supplement."}</P><P><strong>{"Catalogue entry:"}</strong>{" "}<A href={"/products/tirz"}>{"Tirzepatide research peptide product page"}</A></P></Prose></section>,
    lastUpdated: "2026-12-04",
  };
}

const semaglutide_FAQS = [
  {
    "question": "Is this for use in people or animals?",
    "answer": "No. It is a laboratory reference page only."
  },
  {
    "question": "What makes semaglutide different from native GLP-1 in an assay?",
    "answer": "Its substitutions reduce protease susceptibility, and the acyl chain binds albumin, so results depend on buffer composition [1, 5]."
  },
  {
    "question": "Which assays are typical?",
    "answer": "cAMP accumulation, β-arrestin recruitment, receptor binding and internalisation readouts in GLP-1R-expressing cells [3, 4]."
  },
  {
    "question": "How should samples be stored?",
    "answer": "Lyophilised at −20 °C; single-use aliquots after reconstitution [6]."
  },
  {
    "question": "Why does the page cover only laboratory topics?",
    "answer": "The site's scope is in-vitro research reference; it does not discuss use in people."
  }
];
const semaglutide_META = {
  "slug": "semaglutide",
  "title": "Semaglutide",

  "path": "/compounds/semaglutide",
  "shortDescription": "Laboratory reference for semaglutide: acylated GLP-1 receptor agonist, structure, cAMP and β-arrestin assays, handling, analytical testing, references.",
  "aliases": [
    "NN9535"
  ],
  "molecularFormula": "C187H291N45O59",
  "molecularWeight": "4113.58",
  "cas": "910463-68-2",
  "datePublished": "2026-09-02",
  "dateModified": "2026-12-04"
} as const;

function semaglutide(): CompoundLayoutProps {
  return {
    name: "Semaglutide",
    eyebrow: "COMPOUND PROFILE",
    aliases: "NN9535",
    quickDefinition: "Semaglutide is a synthetic, acylated analogue of GLP-1(7-37) that acts as an agonist at the GLP-1 receptor (GLP-1R). The published discovery work describes three structural changes to the native sequence: an Aib substitution at position 8 (associated with resistance to DPP-4 cleavage), an arginine at position 34, and acylation of the lysine at position 26 with a C18 fatty diacid through a linker, which promotes reversible albumin binding. PubChem lists the formula C187H291N45O59 (average mass about 4114 g/mol).",
    identity: <Prose><P><em>{"UK Research Use Only. Educational reference for qualified in-vitro laboratory research. Not a medicine. Not for human or animal consumption, diagnosis, or therapeutic use."}</em></P><H3>{"At a glance"}</H3><UL><li>{"Class: synthetic acylated GLP-1(7-37) analogue, GLP-1R agonist"}</li><li>{"Developmental code: NN9535"}</li><li>{"CAS number: 910463-68-2"}</li><li>{"Molecular formula: C187H291N45O59 (PubChem)"}</li><li>{"Average mass: about 4114 g/mol"}</li><li>{"Laboratory reference page only"}</li></UL></Prose>,
    overview: <Prose><P>{"Semaglutide is a synthetic, acylated analogue of GLP-1(7-37) that acts as an agonist at the GLP-1 receptor (GLP-1R). The published discovery work describes three structural changes to the native sequence: an Aib substitution at position 8 (associated with resistance to DPP-4 cleavage), an arginine at position 34, and acylation of the lysine at position 26 with a C18 fatty diacid through a linker, which promotes reversible albumin binding "}<Cite ns={[1, 2]} />{". PubChem lists the formula C187H291N45O59 (average mass about 4114 g/mol)."}</P><P>{"In the laboratory it serves as a "}<strong>{"reference GLP-1R ligand"}</strong>{": a comparator for single-receptor pharmacology when profiling dual or triple agonists such as "}<A href={"/compounds/tirzepatide"}>{"tirzepatide"}</A>{" and "}<A href={"/compounds/retatrutide"}>{"retatrutide"}</A>{"."}</P></Prose>,
    mechanism: <Prose><UL><li><strong>{"Receptor class."}</strong>{" GLP-1R is a class B GPCR coupled mainly to Gαs. Activation raises cAMP, the standard assay readout "}<Cite ns={[3]} />{"."}</li><li><strong>{"Structure."}</strong>{" The cryo-EM structure of GLP-1R with a peptide agonist and Gs describes the binding mode shared by this ligand class "}<Cite ns={[3]} />{"."}</li><li><strong>{"Biased signalling."}</strong>{" The balance of G-protein versus β-arrestin signalling at GLP-1R is an active area of work, and reduced β-arrestin recruitment has been reported to prolong cAMP signalling in cells "}<Cite ns={[4]} />{". Running cAMP and β-arrestin assays side by side is common."}</li><li><strong>{"Acylation and albumin."}</strong>{" Fatty-acid acylation lets a peptide bind albumin reversibly "}<Cite ns={[5]} />{". Serum albumin in an assay buffer can therefore change apparent potency; record it with the result."}</li><li><strong>{"Glossary."}</strong>{" "}<A href={"/research-hub/glossary/camp-pka-signalling"}>{"cAMP/PKA signalling"}</A>{", "}<A href={"/research-hub/glossary/biased-agonism"}>{"biased agonism"}</A>{", "}<A href={"/research-hub/glossary/albumin-binding"}>{"albumin binding"}</A>{"."}</li></UL></Prose>,
    storage: <Prose><UL><li>{"Lyophilised solid: −20 °C, desiccated, protected from light."}</li><li>{"Equilibrate the sealed vial to room temperature before opening."}</li><li>{"Aliquot into single-use portions, labelled with peptide, concentration, batch, date and analyst; limit freeze-thaw cycles "}<Cite ns={[6]} />{"."}</li><li>{"Acylated peptides adsorb to surfaces at low concentration; use low-binding tubes and tips "}<Cite ns={[7]} />{"."}</li><li>{"General method: "}<A href={"/research-hub/guides/laboratory-reconstitution-guide"}>{"Laboratory Reconstitution Guide"}</A>{", "}<A href={"/research-hub/guides/laboratory-storage-guide"}>{"Laboratory Storage Guide"}</A>{"."}</li></UL></Prose>,
    laboratoryMethodology: <Prose><UL><li><strong>{"RP-HPLC at 214 nm"}</strong>{" for purity as peak-area percentage, with the method stated alongside."}</li><li><strong>{"Mass spectrometry"}</strong>{" for identity against the theoretical average mass of the acylated structure (about 4114 g/mol)."}</li><li><strong>{"SEC-HPLC (optional)"}</strong>{" for aggregation."}</li><li>{"Read the batch certificate with "}<A href={"/research-hub/guides/how-to-read-a-coa"}>{"How to read a COA"}</A>{" and the "}<A href={"/coas"}>{"COA page"}</A>{"."}</li></UL></Prose>,
    faqs: <Prose><P><strong>{"Is this for use in people or animals?"}</strong>{" No. It is a laboratory reference page only."}</P><P><strong>{"What makes semaglutide different from native GLP-1 in an assay?"}</strong>{" Its substitutions reduce protease susceptibility, and the acyl chain binds albumin, so results depend on buffer composition "}<Cite ns={[1, 5]} />{"."}</P><P><strong>{"Which assays are typical?"}</strong>{" cAMP accumulation, β-arrestin recruitment, receptor binding and internalisation readouts in GLP-1R-expressing cells "}<Cite ns={[3, 4]} />{"."}</P><P><strong>{"How should samples be stored?"}</strong>{" Lyophilised at −20 °C; single-use aliquots after reconstitution "}<Cite ns={[6]} />{"."}</P><P><strong>{"Why does the page cover only laboratory topics?"}</strong>{" The site's scope is in-vitro research reference; it does not discuss use in people."}</P></Prose>,
    references: <OL><li id={"ref-1"}>{"Lau J, Bloch P, Schäffer L, et al. Journal of Medicinal Chemistry. 2015;58(18):7370-7380."}{" DOI: "}<A href={"https://doi.org/10.1021/acs.jmedchem.5b00726"} external>{"10.1021/acs.jmedchem.5b00726"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/26308095/"} external>{"26308095"}</A>{"."}</li><li id={"ref-2"}>{"Knudsen LB, Lau J. The discovery and development of liraglutide and semaglutide. Frontiers in Endocrinology. 2019;10:155."}{" DOI: "}<A href={"https://doi.org/10.3389/fendo.2019.00155"} external>{"10.3389/fendo.2019.00155"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/31031702/"} external>{"31031702"}</A>{"."}</li><li id={"ref-3"}>{"Zhang Y, Sun B, Feng D, et al. Cryo-EM structure of the activated GLP-1 receptor in complex with a G protein. Nature. 2017;546(7657):248-253."}{" DOI: "}<A href={"https://doi.org/10.1038/nature22394"} external>{"10.1038/nature22394"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/28538729/"} external>{"28538729"}</A>{"."}</li><li id={"ref-4"}>{"Jones B, McGlone ER, Fang Z, et al. Genetic and biased agonist-mediated reductions in β-arrestin recruitment prolong cAMP signaling at glucagon family receptors. Journal of Biological Chemistry. 2021;296:100133."}{" DOI: "}<A href={"https://doi.org/10.1074/jbc.RA120.016334"} external>{"10.1074/jbc.RA120.016334"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/33268378/"} external>{"33268378"}</A>{"."}</li><li id={"ref-5"}>{"Kurtzhals P, Havelund S, Jonassen I, et al. Albumin binding of insulins acylated with fatty acids. Biochemical Journal. 1995;312(Pt 3):725-731."}{" DOI: "}<A href={"https://doi.org/10.1042/bj3120725"} external>{"10.1042/bj3120725"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/8554512/"} external>{"8554512"}</A>{"."}</li><li id={"ref-6"}>{"Manning MC, Chou DK, Murphy BM, Payne RW, Katayama DS. Stability of protein pharmaceuticals: an update. Pharmaceutical Research. 2010;27(4):544-575."}{" DOI: "}<A href={"https://doi.org/10.1007/s11095-009-0045-6"} external>{"10.1007/s11095-009-0045-6"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/20143256/"} external>{"20143256"}</A>{"."}</li><li id={"ref-7"}>{"Goebel-Stengel M, Stengel A, Taché Y, Reeve JR. The importance of using the optimal plasticware and glassware in studies involving peptides. Analytical Biochemistry. 2011;414(1):38-46."}{" DOI: "}<A href={"https://doi.org/10.1016/j.ab.2011.02.009"} external>{"10.1016/j.ab.2011.02.009"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/21315060/"} external>{"21315060"}</A>{"."}</li></OL>,
    relatedGuides: <Prose><UL><li><A href={"/research-hub/guides/glp-1-receptor-explained"}>{"GLP-1 receptor explained"}</A>{" · "}<A href={"/research-hub/guides/incretin-effect-explained"}>{"Incretin effect explained"}</A>{" · "}<A href={"/research-hub/guides/albumin-binding-half-life-extension"}>{"Albumin binding and half-life extension"}</A></li><li><A href={"/compounds/tirzepatide"}>{"Tirzepatide"}</A>{" · "}<A href={"/compounds/retatrutide"}>{"Retatrutide"}</A>{" · "}<A href={"/"}>{"research peptides UK"}</A>{" · "}<A href={"/shop"}>{"Shop"}</A></li></UL></Prose>,
    relatedProducts: <section className="bg-white border border-navy-deep/10 p-6 md:p-8"><div className="text-[10px] font-bold tracking-widest text-gold mb-3">RESEARCH USE ONLY</div><Prose><P>{"For in-vitro laboratory research use only. Not for human or animal consumption, diagnosis, or therapeutic use. Not a medicine, food or dietary supplement."}</P></Prose></section>,
    lastUpdated: "2026-12-04",
  };
}

export const glpCompoundRegistry = {
  "retatrutide": { meta: retatrutide_META, build: retatrutide, faqs: retatrutide_FAQS, identifiers: [{ propertyID: "CAS", value: "2381089-83-2" }, { propertyID: "developmentalCode", value: "LY3437943" }] },
  "tirzepatide": { meta: tirzepatide_META, build: tirzepatide, faqs: tirzepatide_FAQS, identifiers: [{ propertyID: "CAS", value: "2023788-19-2" }, { propertyID: "developmentalCode", value: "LY3298176" }, { propertyID: "Wikidata", value: "Q97154240" }] },
  "semaglutide": { meta: semaglutide_META, build: semaglutide, faqs: semaglutide_FAQS, identifiers: [{ propertyID: "CAS", value: "910463-68-2" }, { propertyID: "developmentalCode", value: "NN9535" }, { propertyID: "Wikidata", value: "Q27088395" }] },
};
