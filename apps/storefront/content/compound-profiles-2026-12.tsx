// @ts-nocheck -- same convention as the other content clusters
/**
 * Six compound profiles (GHRP-2, Gonadorelin, Eloralintide, Thymosin Alpha-1, IGF-1 LR3, VIP), published 4 Dec 2026.
 * Research use only. Text is the approved draft from /workspace/orp/compound-drafts-2026-12-04/ after the compliance trims
 * (Eloralintide reference title shortened; GHRP-2 urine anti-doping reference removed; IGF-1 LR3 follicle reference removed).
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

const ghrp_2_FAQS: { question: string; answer: string }[] = [
  {
    "question": "What is GHRP-2?",
    "answer": "A synthetic hexapeptide amide, D-Ala–D-2-Nal–Ala–Trp–D-Phe–Lys-NH2, that acts as an agonist at the ghrelin receptor and is used as a research tool in in-vitro receptor and pituitary-cell assays."
  },
  {
    "question": "Is GHRP-2 the same as ghrelin?",
    "answer": "No. Ghrelin is a 28-residue acylated peptide, whereas GHRP-2 is a synthetic hexapeptide. Both activate the same receptor [2, 5]."
  }
];

const ghrp_2_META = {
  "slug": "ghrp-2",
  "title": "GHRP-2",
  "seoTitle": "GHRP-2: research reference | Oxford Research Peptides",
  "path": "/compounds/ghrp-2",
  "shortDescription": "GHRP-2 (pralmorelin) is a synthetic hexapeptide agonist of the ghrelin receptor. Structure, in-vitro receptor pharmacology and analysis. Research use only.",
  "aliases": [
    "Growth hormone-releasing peptide-2",
    "Pralmorelin",
    "KP-102"
  ],
  "molecularFormula": "C45H55N9O6",
  "molecularWeight": "818.0",
  "cas": "158861-67-7",
  "datePublished": "2026-12-04",
  "dateModified": "2026-12-04"
} as const;

function ghrp_2(): CompoundLayoutProps {
  return {
    name: "GHRP-2",
    eyebrow: "COMPOUND PROFILE",
    aliases: "Growth hormone-releasing peptide-2, Pralmorelin, KP-102",
    quickDefinition: "GHRP-2 is a synthetic, C-terminally amidated hexapeptide that acts as an agonist at the growth hormone secretagogue receptor (the ghrelin receptor, GHSR-1a). It is studied in cultured pituitary-cell and receptor-pharmacology assays.",
    overview: <Prose><P>{"GHRP-2 belongs to the growth hormone-releasing peptide (GHRP) family of synthetic secretagogues. The receptor these peptides act on was identified by Howard and colleagues in 1996 "}<Cite ns={[1]} />{", and the acylated peptide ghrelin was subsequently isolated as its endogenous ligand "}<Cite ns={[2]} />{". Review literature covers the peptide and peptidomimetic secretagogue classes and their receptor "}<Cite ns={[3]} />{"."}</P><P>{"This reference summarises the published identity, receptor pharmacology and in-vitro research context of GHRP-2 for laboratory researchers. It does not discuss use in people or animals."}</P></Prose>,
    identity: <Prose><H3>{"At a glance"}</H3><UL><li>{"Class: synthetic hexapeptide amide, ghrelin-receptor agonist"}</li><li>{"Residue count: 6 (three D-configured residues and one non-proteinogenic residue)"}</li><li>{"Format: lyophilised solid"}</li></UL></Prose>,
    chemicalMetadata: <Prose><UL><li>{"Sequence: D-Ala–D-2-Nal–Ala–Trp–D-Phe–Lys–NH2 (2-Nal = 3-(2-naphthyl)alanine) "}<Cite ns={[4]} /></li><li>{"Molecular formula: C45H55N9O6"}</li><li>{"Molecular weight: 818.0 g/mol (monoisotopic mass 817.4275 Da)"}</li><li>{"CAS number: 158861-67-7"}</li><li>{"Modification: C-terminal amide"}</li></UL><P>{"Formula, weight and CAS number are taken from the PubChem record for pralmorelin (CID 6918245); the sequence and naming follow reference "}<Cite ns={[4]} />{"."}</P><P>{"Structure–activity work across the GHRP class describes a shared core of Ala–Trp–(D-Phe)–Lys. It was examined in a radioligand competition assay against labelled ghrelin at GHSR-1a "}<Cite ns={[8]} />{". The residues outside the core, including the D-2-naphthylalanine at position 2, differ between members of the class."}</P></Prose>,
    pharmacology: <Prose><P>{"The ghrelin receptor is a class A G protein-coupled receptor that couples to Gq. Cryo-electron microscopy structures of the receptor bound to ghrelin and to the related synthetic agonist GHRP-6 show how an acylated peptide and a synthetic peptide occupy the ligand-binding pocket "}<Cite ns={[5]} />{". A GHRP-2 complex structure was not part of that study."}</P><P>{"The receptor shows strong ligand-independent (constitutive) signalling in transfected COS-7 and HEK293 cells, measured by inositol phosphate turnover and a cAMP-responsive reporter. Ghrelin and several GH secretagogues increased signalling above that baseline "}<Cite ns={[6]} />{". Researchers should therefore expect a non-zero baseline in receptor-expressing cell systems."}</P></Prose>,
    researchApplications: <Prose><UL><li>{"Primary pituitary cell cultures. In partially purified ovine somatotrophs, GHRP-2 increased intracellular cAMP and GH release in a dose-dependent manner. The cAMP response was prevented by an adenylyl cyclase inhibitor, and GHRP-6 did not raise cAMP in the same system, so the two peptides were reported to differ in signalling "}<Cite ns={[7]} />{"."}</li><li>{"Direct pituitary action. KP-102 (GHRP-2) stimulated GH secretion from cultured rat anterior pituitary cells, with lower potency than GH-releasing hormone in that in-vitro setting "}<Cite ns={[4]} />{"."}</li><li>{"Receptor-expressing cell lines. Inositol phosphate turnover and cAMP-responsive reporter assays are the usual readouts for receptor activation and for constitutive activity "}<Cite ns={[6]} />{"."}</li></UL><P>{"Assay conditions should be taken from the methods of the papers being followed. Findings in animals or people are outside the scope of this page."}</P></Prose>,
    laboratoryMethodology: <Prose><P>{"Peptide reference material is typically characterised by two orthogonal methods:"}</P><UL><li>{"Reversed-phase HPLC with UV detection (214 nm for the peptide bond; the tryptophan and naphthyl side chains also absorb near 280 nm) to resolve the main peak from synthesis-related impurities."}</li><li>{"Mass spectrometry for identity. The calculated monoisotopic [M+H]+ ion is approximately 818.4."}</li></UL><P>{"Lot-specific identity and purity data belong in the certificate of analysis supplied with the material, and are not stated here."}</P></Prose>,
    storage: <Prose><P>{"GHRP-2 is supplied as a lyophilised solid. In general laboratory practice, lyophilised peptides are kept dry and protected from moisture and light. The sealed vial is allowed to reach room temperature before opening to limit condensation. Peptides containing tryptophan are generally kept away from light and oxidising conditions. Solutions are prepared shortly before use in a suitable aqueous solvent, and repeated freeze–thaw cycles are avoided. Storage temperature and shelf life should be taken from the documentation supplied with the batch. See the "}<A href={"/research-hub/guides/laboratory-storage-guide"}>{"Laboratory Storage Guide"}</A>{" and "}<A href={"/research-hub/guides/laboratory-reconstitution-guide"}>{"Laboratory Reconstitution Guide"}</A>{"."}</P></Prose>,
    evidenceSummary: <Prose><UL><li>{"The receptor identification and structural work cited here is peer-reviewed, but the GHRP-2-specific primary literature includes a large proportion of older pituitary-cell and animal pharmacology."}</li><li>{"Results from cultured cells from one species (ovine, rat) should not be assumed to apply to another."}</li><li>{"Cell-culture findings are not claims about any catalogue item."}</li></UL></Prose>,
    faqs: <Prose><P><strong>{"What is GHRP-2?"}</strong>{" A synthetic hexapeptide amide, D-Ala–D-2-Nal–Ala–Trp–D-Phe–Lys-NH2, that acts as an agonist at the ghrelin receptor and is used as a research tool in in-vitro receptor and pituitary-cell assays."}</P><P><strong>{"Is GHRP-2 the same as ghrelin?"}</strong>{" No. Ghrelin is a 28-residue acylated peptide, whereas GHRP-2 is a synthetic hexapeptide. Both activate the same receptor "}<Cite ns={[2, 5]} />{"."}</P></Prose>,
    references: <OL><li id={"ref-1"}>{"Howard AD, Feighner SD, Cully DF, et al. A receptor in pituitary and hypothalamus that functions in growth hormone release. Science. 1996;273:974–977."}{" DOI: "}<A href={"https://doi.org/10.1126/science.273.5277.974"} external>{"10.1126/science.273.5277.974"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/8688086/"} external>{"8688086"}</A>{"."}</li><li id={"ref-2"}>{"Kojima M, Hosoda H, Date Y, et al. Ghrelin is a growth-hormone-releasing acylated peptide from stomach. Nature. 1999;402:656–660."}{" DOI: "}<A href={"https://doi.org/10.1038/45230"} external>{"10.1038/45230"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/10604470/"} external>{"10604470"}</A>{"."}</li><li id={"ref-3"}>{"Smith RG, Van der Ploeg LH, Howard AD, et al. Peptidomimetic regulation of growth hormone secretion. Endocrine Reviews. 1997;18:621–645."}{" DOI: "}<A href={"https://doi.org/10.1210/edrv.18.5.0316"} external>{"10.1210/edrv.18.5.0316"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/9331545/"} external>{"9331545"}</A>{"."}</li><li id={"ref-4"}>{"Doi N, Hirotani C, Ukai K, et al. Pharmacological characteristics of KP-102 (GHRP-2), a potent growth hormone-releasing peptide. Arzneimittelforschung. 2004;54:857–867."}{" DOI: "}<A href={"https://doi.org/10.1055/s-0031-1297041"} external>{"10.1055/s-0031-1297041"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/15646370/"} external>{"15646370"}</A>{"."}</li><li id={"ref-5"}>{"Wang Y, Guo S, Zhuang Y, et al. Molecular recognition of an acyl-peptide hormone and activation of ghrelin receptor. Nature Communications. 2021;12:5064."}{" DOI: "}<A href={"https://doi.org/10.1038/s41467-021-25364-2"} external>{"10.1038/s41467-021-25364-2"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/34417468/"} external>{"34417468"}</A>{"."}</li><li id={"ref-6"}>{"Holst B, Cygankiewicz A, Jensen TH, et al. High constitutive signaling of the ghrelin receptor: identification of a potent inverse agonist. Molecular Endocrinology. 2003;17:2201–2210."}{" DOI: "}<A href={"https://doi.org/10.1210/me.2003-0069"} external>{"10.1210/me.2003-0069"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/12907757/"} external>{"12907757"}</A>{"."}</li><li id={"ref-7"}>{"Wu D, Chen C, Zhang J, et al. The effects of GH-releasing peptide-6 (GHRP-6) and GHRP-2 on intracellular adenosine 3′,5′-monophosphate (cAMP) levels and GH secretion in ovine and rat somatotrophs. Journal of Endocrinology. 1996;148:197–205."}{" DOI: "}<A href={"https://doi.org/10.1677/joe.0.1480197"} external>{"10.1677/joe.0.1480197"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/8699133/"} external>{"8699133"}</A>{"."}</li><li id={"ref-8"}>{"Ferro P, Krotov G, Zvereva I, et al. Structure-activity relationship for peptidic growth hormone secretagogues. Drug Testing and Analysis. 2017;9:87–95."}{" DOI: "}<A href={"https://doi.org/10.1002/dta.1947"} external>{"10.1002/dta.1947"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/26811125/"} external>{"26811125"}</A>{"."}</li></OL>,
    relatedProducts: <section className="bg-white border border-navy-deep/10 p-6 md:p-8"><div className="text-[10px] font-bold tracking-widest text-gold mb-3">RESEARCH USE ONLY</div><Prose><P>{"For in-vitro laboratory research use only. Not for human or animal consumption, diagnosis, or therapeutic use. Not a medicine, food or dietary supplement."}</P><P><strong>{"Catalogue entry:"}</strong>{" "}<A href={"/products/ghrp-2"}>{"GHRP-2 research peptide product page"}</A></P><P>{"Also listed in the "}<A href={"/shop/growth-hormone-research"}>{"Growth Hormone & Growth Factor Research"}</A>{" category."}</P></Prose></section>,
    lastUpdated: PUBLISHED,
  };
}

const gonadorelin_FAQS: { question: string; answer: string }[] = [
  {
    "question": "Is gonadorelin the same as GnRH?",
    "answer": "Gonadorelin is the nonproprietary name for the synthetic peptide with the GnRH-I sequence. PubChem lists GnRH-I and gonadotropin-releasing factor among its synonyms."
  },
  {
    "question": "Which receptor does it act on in cell studies?",
    "answer": "The type I GnRH receptor, signalling mainly through Gq/G11 [3, 4]."
  }
];

const gonadorelin_META = {
  "slug": "gonadorelin",
  "title": "Gonadorelin",
  "seoTitle": "Gonadorelin: research reference | Oxford Research Peptides",
  "path": "/compounds/gonadorelin",
  "shortDescription": "Gonadorelin is the synthetic GnRH decapeptide. Sequence, GnRH receptor signalling in cell systems and analytical notes for laboratory research use only.",
  "aliases": [
    "GnRH-I",
    "Gonadoliberin I",
    "LH-releasing factor",
    "Gonadotropin-releasing factor"
  ],
  "molecularFormula": "C55H75N17O13",
  "molecularWeight": "1182.3",
  "cas": "33515-09-2",
  "datePublished": "2026-12-04",
  "dateModified": "2026-12-04"
} as const;

function gonadorelin(): CompoundLayoutProps {
  return {
    name: "Gonadorelin",
    eyebrow: "COMPOUND PROFILE",
    aliases: "GnRH-I, Gonadoliberin I, LH-releasing factor, Gonadotropin-releasing factor",
    quickDefinition: "Gonadorelin is the synthetic decapeptide with the sequence of gonadotropin-releasing hormone (GnRH-I), studied in receptor-binding and second-messenger assays on the type I GnRH receptor.",
    overview: <Prose><P>{"Gonadorelin is the nonproprietary name for the decapeptide that corresponds to the hypothalamic gonadotropin-releasing hormone first characterised in the early 1970s. The sequence of the porcine hormone was proposed by Matsuo and colleagues in 1971 "}<Cite ns={[1]} />{", and its isolation and properties were reported in the same period by Schally and colleagues "}<Cite ns={[2]} />{"."}</P><P>{"This reference summarises the published identity, receptor pharmacology and in-vitro research context of gonadorelin for laboratory researchers. It does not discuss use in people or animals. Because variation in ligand structure may influence which intracellular signalling route is selected "}<Cite ns={[3]} />{", confirming the exact sequence of the peptide in use matters when interpreting a GnRH receptor assay."}</P></Prose>,
    identity: <Prose><H3>{"At a glance"}</H3><UL><li>{"Class: synthetic decapeptide amide (GnRH-I sequence)"}</li><li>{"Residue count: 10, including an N-terminal pyroglutamic acid"}</li><li>{"Format: lyophilised solid"}</li></UL></Prose>,
    chemicalMetadata: <Prose><UL><li>{"Sequence: pGlu–His–Trp–Ser–Tyr–Gly–Leu–Arg–Pro–Gly–NH2"}</li><li>{"Molecular formula: C55H75N17O13"}</li><li>{"Molecular weight: 1182.3 g/mol (monoisotopic mass 1181.573 Da)"}</li><li>{"CAS number: 33515-09-2"}</li><li>{"Modifications: N-terminal pyroglutamate (cyclised glutamine) and C-terminal amide"}</li></UL><P>{"Formula, weight, CAS number and sequence are taken from the PubChem record for gonadorelin (CID 638793). The N-terminal pyroglutamate and C-terminal amide mean the peptide has no free amino or carboxyl terminus, which is relevant for analytical method choice."}</P></Prose>,
    pharmacology: <Prose><P>{"Gonadorelin acts on the type I GnRH receptor (GnRHR), a class A G protein-coupled receptor. In the pituitary gonadotrope, this receptor couples mainly through Gq/G11 to phospholipase C-β, generating inositol 1,4,5-trisphosphate and diacylglycerol, mobilising calcium and activating protein kinase C isoforms. These in turn activate MAPK cascades, including ERK, JNK and p38 "}<Cite ns={[3, 4]} />{". Coupling to other G proteins and G protein-independent signalling has also been described, and the signalling selected may depend on ligand structure "}<Cite ns={[3]} />{"."}</P><P>{"The mammalian type I receptor is unusual among G protein-coupled receptors because it lacks a cytoplasmic carboxy-terminal tail. This was first noted in the cloned mouse receptor, a 327-residue protein "}<Cite ns={[5]} />{", and in the cloned human receptor, a 328-residue protein that is about 90% identical to the mouse sequence "}<Cite ns={[6]} />{". A review of the receptor's structure and ligand binding places it within the class A GPCR framework "}<Cite ns={[7]} />{"."}</P></Prose>,
    researchApplications: <Prose><UL><li>{"Receptor-binding assays. In membranes from COS-1 cells expressing the human receptor, GnRH agonists and an antagonist displaced a radiolabelled GnRH agonist with nanomolar dissociation constants "}<Cite ns={[6]} />{"."}</li><li>{"Second-messenger assays. In the same cells, GnRH produced an increase in phosphoinositide turnover with an EC50 of approximately 3 nM, and the response was inhibited by GnRH antagonists "}<Cite ns={[6]} />{"."}</li><li>{"Expression systems. The mouse receptor was functionally expressed in Xenopus oocytes, and the human receptor in oocytes and COS-1 cells "}<Cite ns={[5, 6]} />{"."}</li><li>{"Downstream signalling. Calcium mobilisation, PKC and MAPK readouts, and transcriptional readouts for gonadotropin-subunit genes are described in the receptor-signalling literature "}<Cite ns={[4]} />{"."}</li></UL><P>{"Assay conditions, cell lines and peptide concentrations should be taken from the methods of the papers being followed, not from this page."}</P></Prose>,
    laboratoryMethodology: <Prose><P>{"Peptide reference material is typically characterised by two orthogonal methods:"}</P><UL><li>{"Reversed-phase HPLC with UV detection (214 nm for the peptide bond; tryptophan and tyrosine also absorb near 280 nm) to resolve the main peak from synthesis-related impurities."}</li><li>{"Mass spectrometry for identity. The calculated monoisotopic [M+H]+ ion is approximately 1182.6, and the [M+2H]2+ ion approximately 591.8."}</li></UL><P>{"Lot-specific identity and purity data belong in the certificate of analysis supplied with the material, and are not stated here."}</P></Prose>,
    storage: <Prose><P>{"Gonadorelin is supplied as a lyophilised solid. In general laboratory practice, lyophilised peptides are kept dry and protected from moisture and light. The sealed vial is allowed to reach room temperature before opening to limit condensation. Solutions are prepared shortly before use in a suitable aqueous solvent, aliquoted, and repeated freeze–thaw cycles are avoided. Storage temperature and shelf life should be taken from the documentation supplied with the batch. See the "}<A href={"/research-hub/guides/laboratory-storage-guide"}>{"Laboratory Storage Guide"}</A>{" and "}<A href={"/research-hub/guides/laboratory-reconstitution-guide"}>{"Laboratory Reconstitution Guide"}</A>{"."}</P></Prose>,
    evidenceSummary: <Prose><UL><li>{"The receptor cloning and signalling work cited here is peer-reviewed and extensively studied, but it was performed in heterologous expression systems and specific cell types."}</li><li>{"Signalling readouts vary with cell type, receptor density and species, and should be matched to the assay being designed."}</li><li>{"Cell-culture and expression-system findings are not claims about any catalogue item."}</li></UL></Prose>,
    faqs: <Prose><P><strong>{"Is gonadorelin the same as GnRH?"}</strong>{" Gonadorelin is the nonproprietary name for the synthetic peptide with the GnRH-I sequence. PubChem lists GnRH-I and gonadotropin-releasing factor among its synonyms."}</P><P><strong>{"Which receptor does it act on in cell studies?"}</strong>{" The type I GnRH receptor, signalling mainly through Gq/G11 "}<Cite ns={[3, 4]} />{"."}</P></Prose>,
    references: <OL><li id={"ref-1"}>{"Matsuo H, Baba Y, Nair RM, Arimura A, Schally AV. Structure of the porcine LH- and FSH-releasing hormone. I. The proposed amino acid sequence. Biochemical and Biophysical Research Communications. 1971;43:1334–1339."}{" DOI: "}<A href={"https://doi.org/10.1016/s0006-291x(71)80019-0"} external>{"10.1016/s0006-291x(71)80019-0"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/4936338/"} external>{"4936338"}</A>{"."}</li><li id={"ref-2"}>{"Schally AV, Arimura A, Baba Y, et al. Isolation and properties of the FSH and LH-releasing hormone. Biochemical and Biophysical Research Communications. 1971;43:393–399."}{" DOI: "}<A href={"https://doi.org/10.1016/0006-291x(71)90766-2"} external>{"10.1016/0006-291x(71)90766-2"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/4930860/"} external>{"4930860"}</A>{"."}</li><li id={"ref-3"}>{"Millar RP, Lu ZL, Pawson AJ, et al. Gonadotropin-releasing hormone receptors. Endocrine Reviews. 2004;25:235–275."}{" DOI: "}<A href={"https://doi.org/10.1210/er.2003-0002"} external>{"10.1210/er.2003-0002"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/15082521/"} external>{"15082521"}</A>{"."}</li><li id={"ref-4"}>{"Naor Z. Signaling by G-protein-coupled receptor (GPCR): studies on the GnRH receptor. Frontiers in Neuroendocrinology. 2009;30:10–29."}{" DOI: "}<A href={"https://doi.org/10.1016/j.yfrne.2008.07.001"} external>{"10.1016/j.yfrne.2008.07.001"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/18708085/"} external>{"18708085"}</A>{"."}</li><li id={"ref-5"}>{"Tsutsumi M, Zhou W, Millar RP, et al. Cloning and functional expression of a mouse gonadotropin-releasing hormone receptor. Molecular Endocrinology. 1992;6:1163–1169."}{" DOI: "}<A href={"https://doi.org/10.1210/mend.6.7.1324422"} external>{"10.1210/mend.6.7.1324422"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/1324422/"} external>{"1324422"}</A>{"."}</li><li id={"ref-6"}>{"Chi L, Zhou W, Prikhozhan A, et al. Cloning and characterization of the human GnRH receptor. Molecular and Cellular Endocrinology. 1993;91:R1–R6."}{" DOI: "}<A href={"https://doi.org/10.1016/0303-7207(93)90278-r"} external>{"10.1016/0303-7207(93)90278-r"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/8386108/"} external>{"8386108"}</A>{"."}</li><li id={"ref-7"}>{"Flanagan CA, Manilall A. Gonadotropin-releasing hormone (GnRH) receptor structure and GnRH binding. Frontiers in Endocrinology. 2017;8:274."}{" DOI: "}<A href={"https://doi.org/10.3389/fendo.2017.00274"} external>{"10.3389/fendo.2017.00274"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/29123501/"} external>{"29123501"}</A>{"."}</li></OL>,
    relatedProducts: <section className="bg-white border border-navy-deep/10 p-6 md:p-8"><div className="text-[10px] font-bold tracking-widest text-gold mb-3">RESEARCH USE ONLY</div><Prose><P>{"For in-vitro laboratory research use only. Not for human or animal consumption, diagnosis, or therapeutic use. Not a medicine, food or dietary supplement."}</P><P><strong>{"Catalogue entry:"}</strong>{" "}<A href={"/products/gonadorelin"}>{"Gonadorelin research peptide product page"}</A></P><P>{"Also listed in the "}<A href={"/shop/neuropeptide-research"}>{"Neuropeptide Research"}</A>{" category."}</P></Prose></section>,
    lastUpdated: PUBLISHED,
  };
}

const eloralintide_FAQS: { question: string; answer: string }[] = [
  {
    "question": "What does eloralintide act on?",
    "answer": "In the published in-vitro work, amylin receptors, with a reported preference for AMY1R over CTR and AMY3R [1]."
  },
  {
    "question": "Are amylin receptors a single receptor?",
    "answer": "No. They are heteromers of the calcitonin receptor with a RAMP, and the RAMP partner changes their pharmacology [3, 5]."
  }
];

const eloralintide_META = {
  "slug": "eloralintide",
  "title": "Eloralintide",
  "seoTitle": "Eloralintide: research reference | Oxford Research Peptides",
  "path": "/compounds/eloralintide",
  "shortDescription": "Eloralintide (LY3841136) is a synthetic amylin-receptor agonist. Receptor pharmacology, in-vitro selectivity data and analytical notes. Research use only.",
  "aliases": [
    "LY3841136",
    "LY-3841136",
    "AMY-1176"
  ],
  "molecularFormula": "C201H319N49O65S2",
  "molecularWeight": "4526",
  "cas": "2883634-40-8",
  "datePublished": "2026-12-04",
  "dateModified": "2026-12-04"
} as const;

function eloralintide(): CompoundLayoutProps {
  return {
    name: "Eloralintide",
    eyebrow: "COMPOUND PROFILE",
    aliases: "LY3841136, LY-3841136, AMY-1176",
    quickDefinition: "Eloralintide is a synthetic, chemically modified analogue of the peptide hormone amylin. In published in-vitro work it is described as an agonist of amylin receptors, with a preference for the amylin 1 receptor subtype. This page covers receptor pharmacology only.",
    overview: <Prose><P>{"Eloralintide (LY3841136) is a recent amylin analogue. Its primary pharmacology paper describes in-vitro assays in cell lines that selectively express rat or human amylin 1 receptor (AMY1R), amylin 3 receptor (AMY3R) or the calcitonin receptor (CTR) "}<Cite ns={[1]} />{". To place those data in context, this page first summarises the receptor family that amylin analogues act on."}</P><P>{"This reference is deliberately limited to molecular identity and receptor pharmacology. It does not summarise animal or human studies, and it does not discuss any physiological or clinical outcome."}</P></Prose>,
    identity: <Prose><H3>{"At a glance"}</H3><UL><li>{"Class: synthetic amylin analogue (peptide with non-proteinogenic modifications)"}</li><li>{"Parent hormone: amylin, a 37-amino-acid peptide "}<Cite ns={[2]} /></li><li>{"Format: lyophilised solid"}</li></UL></Prose>,
    chemicalMetadata: <Prose><UL><li>{"Molecular formula: C201H319N49O65S2"}</li><li>{"Molecular weight: approximately 4526 g/mol (monoisotopic mass 4525.267 Da)"}</li><li>{"CAS number: 2883634-40-8"}</li><li>{"Sequence: not reproduced here, because a verified peptide-literature sequence was not located"}</li></UL><P>{"The formula, weight and CAS number are taken from the PubChem record for eloralintide (CID 175663130). That record's computed structure lists features that are not found in native amylin: a cyclic N-terminal segment closed through an S–CH2–S linkage, an α-methylated phenylalanine, an N-methylated residue, a C-terminal tyrosine amide, and a lysine side chain derivatised with a C20 fatty diacid through a glutamate-containing linker. These are database-derived descriptions and should be checked against the supplier's structural documentation."}</P></Prose>,
    pharmacology: <Prose><P>{"Amylin receptors are not single proteins. They are multisubunit class B G protein-coupled receptors, built from a core receptor, the calcitonin receptor, together with a receptor activity-modifying protein (RAMP) "}<Cite ns={[2, 3]} />{". RAMPs were first shown to control the transport and ligand specificity of the calcitonin receptor-like receptor "}<Cite ns={[4]} />{". Co-expressing RAMP1 or RAMP3 with the human calcitonin receptor in COS-7 cells then generated two distinct amylin-receptor phenotypes "}<Cite ns={[5]} />{". In current nomenclature these are the AMY1 and AMY3 receptors, the calcitonin receptor with RAMP1 or RAMP3 respectively "}<Cite ns={[3]} />{". The International Union of Pharmacology nomenclature for these receptors acknowledges that their pharmacology depends on expression level and cell context, so experimental conditions need to be tightly controlled "}<Cite ns={[3]} />{"."}</P><P>{"In the eloralintide study, assays in cells expressing a single receptor subtype were used to compare activation. Eloralintide was reported to preferentially activate human AMY1R, with about 12-fold preference over CTR and about 11-fold over AMY3R. In the rat receptors, both AMY1R and AMY3R were activated more potently than CTR "}<Cite ns={[1]} />{"."}</P></Prose>,
    researchApplications: <Prose><UL><li>{"Receptor selectivity profiling. Activation assays in cell lines that selectively express AMY1R, AMY3R or CTR are the design described in the primary paper "}<Cite ns={[1]} />{"."}</li><li>{"Species comparison. Human and rat receptor orthologues were tested side by side, and the selectivity pattern differed between them "}<Cite ns={[1]} />{"."}</li><li>{"Receptor biology. Because amylin-receptor pharmacology depends on RAMP partner and expression level, reconstitution experiments in defined cell backgrounds are standard in this area "}<Cite ns={[3, 5, 6]} />{"."}</li></UL><P>{"Assay formats, cell lines and concentrations should be taken from the methods of the papers being followed, not from this page. Animal and human data in the cited literature are outside the scope of this page."}</P></Prose>,
    laboratoryMethodology: <Prose><P>{"Peptide reference material is typically characterised by two orthogonal methods:"}</P><UL><li>{"Reversed-phase HPLC with UV detection at 214 nm to resolve the main peak from synthesis-related impurities. A lipidated peptide is relatively hydrophobic, so gradient and column choice differ from those for short, polar peptides."}</li><li>{"Mass spectrometry for identity, using the average molecular weight listed above as the reference. Multiply charged ions are expected for a peptide of this size."}</li></UL><P>{"Lot-specific identity and purity data belong in the certificate of analysis supplied with the material, and are not stated here."}</P></Prose>,
    storage: <Prose><P>{"Eloralintide is supplied as a lyophilised solid. No peer-reviewed solubility or solution-stability data specific to eloralintide were located for this page, so none are given. In general laboratory practice, lyophilised peptides are kept dry and protected from moisture and light, and the sealed vial is allowed to reach room temperature before opening. Peptides carrying fatty-acid chains may adsorb to some plastics, so low-binding labware is commonly used. Repeated freeze–thaw cycles are avoided. Storage temperature and shelf life should be taken from the documentation supplied with the batch. See the "}<A href={"/research-hub/guides/laboratory-storage-guide"}>{"Laboratory Storage Guide"}</A>{" and "}<A href={"/research-hub/guides/laboratory-reconstitution-guide"}>{"Laboratory Reconstitution Guide"}</A>{"."}</P></Prose>,
    evidenceSummary: <Prose><UL><li>{"The compound-specific in-vitro receptor pharmacology located for this page comes from a single primary publication, and independent replication of the selectivity values was not located."}</li><li>{"Selectivity ratios depend on the cell system, receptor expression level and species."}</li><li>{"Cell-culture findings are not claims about any catalogue item."}</li></UL></Prose>,
    faqs: <Prose><P><strong>{"What does eloralintide act on?"}</strong>{" In the published in-vitro work, amylin receptors, with a reported preference for AMY1R over CTR and AMY3R "}<Cite ns={[1]} />{"."}</P><P><strong>{"Are amylin receptors a single receptor?"}</strong>{" No. They are heteromers of the calcitonin receptor with a RAMP, and the RAMP partner changes their pharmacology "}<Cite ns={[3, 5]} />{"."}</P></Prose>,
    references: <OL><li id={"ref-1"}>{"Briere DA, Qu H, Lansu K, et al. Eloralintide (LY3841136), a novel amylin receptor agonist. Molecular Metabolism. 2025;102:102271."}{" DOI: "}<A href={"https://doi.org/10.1016/j.molmet.2025.102271"} external>{"10.1016/j.molmet.2025.102271"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/41109426/"} external>{"41109426"}</A>{"."}</li><li id={"ref-2"}>{"Hay DL, Chen S, Lutz TA, et al. Amylin: pharmacology, physiology, and clinical potential. Pharmacological Reviews. 2015;67:564–600."}{" DOI: "}<A href={"https://doi.org/10.1124/pr.115.010629"} external>{"10.1124/pr.115.010629"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/26071095/"} external>{"26071095"}</A>{"."}</li><li id={"ref-3"}>{"Poyner DR, Sexton PM, Marshall I, et al. International Union of Pharmacology. XXXII. The mammalian calcitonin gene-related peptides, adrenomedullin, amylin, and calcitonin receptors. Pharmacological Reviews. 2002;54:233–246."}{" DOI: "}<A href={"https://doi.org/10.1124/pr.54.2.233"} external>{"10.1124/pr.54.2.233"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/12037140/"} external>{"12037140"}</A>{"."}</li><li id={"ref-4"}>{"McLatchie LM, Fraser NJ, Main MJ, et al. RAMPs regulate the transport and ligand specificity of the calcitonin-receptor-like receptor. Nature. 1998;393:333–339."}{" DOI: "}<A href={"https://doi.org/10.1038/30666"} external>{"10.1038/30666"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/9620797/"} external>{"9620797"}</A>{"."}</li><li id={"ref-5"}>{"Christopoulos G, Perry KJ, Morfis M, et al. Multiple amylin receptors arise from receptor activity-modifying protein interaction with the calcitonin receptor gene product. Molecular Pharmacology. 1999;56:235–242."}{" DOI: "}<A href={"https://doi.org/10.1124/mol.56.1.235"} external>{"10.1124/mol.56.1.235"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/10385705/"} external>{"10385705"}</A>{"."}</li><li id={"ref-6"}>{"Hay DL, Pioszak AA. Receptor activity-modifying proteins (RAMPs): new insights and roles. Annual Review of Pharmacology and Toxicology. 2016;56:469–487."}{" DOI: "}<A href={"https://doi.org/10.1146/annurev-pharmtox-010715-103120"} external>{"10.1146/annurev-pharmtox-010715-103120"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/26514202/"} external>{"26514202"}</A>{"."}</li></OL>,
    relatedProducts: <section className="bg-white border border-navy-deep/10 p-6 md:p-8"><div className="text-[10px] font-bold tracking-widest text-gold mb-3">RESEARCH USE ONLY</div><Prose><P>{"For in-vitro laboratory research use only. Not for human or animal consumption, diagnosis, or therapeutic use. Not a medicine, food or dietary supplement."}</P><P><strong>{"Catalogue entry:"}</strong>{" "}<A href={"/products/eloralintide"}>{"Eloralintide research peptide product page"}</A></P><P>{"Also listed in the "}<A href={"/shop/amylin-receptor-research"}>{"Amylin Receptor Research"}</A>{" category."}</P></Prose></section>,
    lastUpdated: PUBLISHED,
  };
}

const thymosin_alpha_1_FAQS: { question: string; answer: string }[] = [
  {
    "question": "Where does the thymosin alpha-1 sequence come from?",
    "answer": "It matches residues 2–29 of prothymosin alpha, which is processed to the 28-residue peptide [3]."
  },
  {
    "question": "Does it have a defined receptor?",
    "answer": "The cited cell-culture work links its activity to Toll-like receptor and MyD88 signalling, but those studies do not establish a molecular binding target [4, 5]."
  }
];

const thymosin_alpha_1_META = {
  "slug": "thymosin-alpha-1",
  "title": "Thymosin Alpha-1",
  "seoTitle": "Thymosin Alpha-1: reference | Oxford Research Peptides",
  "path": "/compounds/thymosin-alpha-1",
  "shortDescription": "Thymosin alpha-1 is a 28-residue N-acetylated peptide derived from prothymosin alpha. Identity and in-vitro dendritic-cell studies. Research use only.",
  "aliases": [
    "Thymosin alpha 1",
    "Thymalfasin",
    "Tα1"
  ],
  "molecularFormula": "C129H215N33O55",
  "molecularWeight": "3108.3",
  "cas": "62304-98-7",
  "datePublished": "2026-12-04",
  "dateModified": "2026-12-04"
} as const;

function thymosin_alpha_1(): CompoundLayoutProps {
  return {
    name: "Thymosin Alpha-1",
    eyebrow: "COMPOUND PROFILE",
    aliases: "Thymosin alpha 1, Thymalfasin, Tα1",
    quickDefinition: "Thymosin alpha-1 is a 28-amino-acid, N-terminally acetylated peptide that corresponds to the N-terminal region of the precursor protein prothymosin alpha. It is studied in cultured dendritic-cell and Toll-like receptor signalling assays.",
    overview: <Prose><P>{"Thymosin alpha-1 was first isolated from calf thymus tissue and sequenced by Goldstein and colleagues, who described it as a heat-stable, highly acidic polypeptide of 28 amino acid residues "}<Cite ns={[1]} />{". It was characterised further by Low and colleagues in the same period as a component of the partially purified extract known as thymosin fraction 5 "}<Cite ns={[2]} />{". Later work established that the peptide is produced by cleavage of prothymosin alpha "}<Cite ns={[3]} />{"."}</P><P>{"This reference summarises the published identity, signalling studies and research context of thymosin alpha-1 for laboratory researchers. It does not discuss use in people or animals."}</P></Prose>,
    identity: <Prose><H3>{"At a glance"}</H3><UL><li>{"Class: endogenous-sequence peptide fragment, N-terminally acetylated"}</li><li>{"Parent protein: prothymosin alpha"}</li><li>{"Residue count: 28"}</li><li>{"Format: lyophilised solid"}</li></UL></Prose>,
    chemicalMetadata: <Prose><UL><li>{"Sequence: Ac–Ser–Asp–Ala–Ala–Val–Asp–Thr–Ser–Ser–Glu–Ile–Thr–Thr–Lys–Asp–Leu–Lys–Glu–Lys–Lys–Glu–Val–Val–Glu–Glu–Ala–Glu–Asn"}</li><li>{"Molecular formula: C129H215N33O55"}</li><li>{"Molecular weight: 3108.3 g/mol"}</li><li>{"CAS number: 62304-98-7"}</li><li>{"Modification: N-terminal acetylation"}</li></UL><P>{"The sequence matches residues 2–29 of human prothymosin alpha (UniProt P06454), where the peptide is annotated as thymosin alpha-1 and the N-terminal serine is acetylated. Formula, weight and CAS number are taken from the PubChem record for thymalfasin (CID 16130571). The sequence is rich in aspartic and glutamic acid residues, which accounts for its reported highly acidic character "}<Cite ns={[1, 2]} />{"."}</P></Prose>,
    mechanism: <Prose><P>{"The cell-culture work on thymosin alpha-1 centres on dendritic cells. In dendritic cells pulsed with Aspergillus fumigatus, the peptide was reported to induce functional maturation and interleukin-12 production through a p38 MAPK and NF-κB-dependent pathway. The effect involved the MyD88-dependent pathway and distinct Toll-like receptors "}<Cite ns={[4]} />{". A later study reported that the peptide primed dendritic cells through Toll-like receptor 9 (TLR9), and induced indoleamine 2,3-dioxygenase (IDO) expression and function in murine dendritic cells. IDO induction required both TLR9 and type I interferon receptor signalling "}<Cite ns={[5]} />{". Reviews summarise these findings as evidence that the peptide acts on dendritic-cell signalling pathways "}<Cite ns={[3]} />{"."}</P><P>{"These studies describe signalling that depends on Toll-like receptor and MyD88 pathways. They do not by themselves establish the molecular binding target of the peptide, and this page does not assign one."}</P></Prose>,
    researchClassification: <Prose><UL><li>{"Family: thymic peptides (research classification)."}</li><li>{"Structural type: linear 28-residue peptide with an acetylated N-terminus and no disulfide bonds."}</li><li>{"Origin of the sequence: the N-terminal region of prothymosin alpha "}<Cite ns={[3]} />{"."}</li></UL></Prose>,
    researchApplications: <Prose><UL><li>{"Dendritic-cell cultures. Maturation markers, cytokine production (for example interleukin-12) and T-helper cell priming readouts in cultured murine and human dendritic cells "}<Cite ns={[4, 5]} />{"."}</li><li>{"Pathway dissection. Experiments that test whether a response depends on MyD88, TLR9 or type I interferon receptor signalling "}<Cite ns={[4, 5]} />{"."}</li><li>{"Enzyme-activity readouts. IDO expression and tryptophan-catabolism assays in cultured dendritic cells "}<Cite ns={[5]} />{"."}</li></UL><P>{"The cited papers also include animal experiments. Those are outside the scope of this page, and assay conditions should be taken from the methods of the papers being followed."}</P></Prose>,
    laboratoryMethodology: <Prose><P>{"Peptide reference material is typically characterised by two orthogonal methods:"}</P><UL><li>{"Reversed-phase HPLC with UV detection at 214 nm to resolve the main peak from synthesis-related impurities. Because the sequence has no tryptophan, tyrosine or phenylalanine, absorbance at 280 nm is negligible and 214 nm is the practical wavelength."}</li><li>{"Mass spectrometry for identity. The expected average mass is about 3108.3 Da, and a peptide of this size gives multiply charged ions. The N-terminal acetyl group means the peptide has no free N-terminus, so Edman sequencing is not applicable."}</li></UL><P>{"Lot-specific identity and purity data belong in the certificate of analysis supplied with the material, and are not stated here."}</P></Prose>,
    storage: <Prose><P>{"Thymosin alpha-1 is supplied as a lyophilised solid. In general laboratory practice, lyophilised peptides are kept dry and protected from moisture and light. The sealed vial is allowed to reach room temperature before opening to limit condensation. Solutions are prepared shortly before use in a suitable aqueous solvent, and repeated freeze–thaw cycles are avoided. Storage temperature and shelf life should be taken from the documentation supplied with the batch. See the "}<A href={"/research-hub/guides/laboratory-storage-guide"}>{"Laboratory Storage Guide"}</A>{" and "}<A href={"/research-hub/guides/laboratory-reconstitution-guide"}>{"Laboratory Reconstitution Guide"}</A>{"."}</P></Prose>,
    evidenceSummary: <Prose><UL><li>{"The signalling studies cited here come from one research group, and independent replication was not assessed for this page."}</li><li>{"Dendritic-cell responses depend on cell type, species and culture conditions."}</li><li>{"Cell-culture findings are not claims about any catalogue item."}</li></UL></Prose>,
    faqs: <Prose><P><strong>{"Where does the thymosin alpha-1 sequence come from?"}</strong>{" It matches residues 2–29 of prothymosin alpha, which is processed to the 28-residue peptide "}<Cite ns={[3]} />{"."}</P><P><strong>{"Does it have a defined receptor?"}</strong>{" The cited cell-culture work links its activity to Toll-like receptor and MyD88 signalling, but those studies do not establish a molecular binding target "}<Cite ns={[4, 5]} />{"."}</P></Prose>,
    references: <OL><li id={"ref-1"}>{"Goldstein AL, Low TL, McAdoo M, et al. Thymosin alpha1: isolation and sequence analysis of an immunologically active thymic polypeptide. Proceedings of the National Academy of Sciences USA. 1977;74:725–729."}{" DOI: "}<A href={"https://doi.org/10.1073/pnas.74.2.725"} external>{"10.1073/pnas.74.2.725"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/265536/"} external>{"265536"}</A>{"."}</li><li id={"ref-2"}>{"Low TL, Thurman GB, McAdoo M, et al. The chemistry and biology of thymosin. I. Isolation, characterization, and biological activities of thymosin alpha1 and polypeptide beta1 from calf thymus. Journal of Biological Chemistry. 1979;254:981–986."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/216684/"} external>{"216684"}</A>{"."}</li><li id={"ref-3"}>{"Romani L, Bistoni F, Montagnoli C, et al. Thymosin alpha1: an endogenous regulator of inflammation, immunity, and tolerance. Annals of the New York Academy of Sciences. 2007;1112:326–338."}{" DOI: "}<A href={"https://doi.org/10.1196/annals.1415.002"} external>{"10.1196/annals.1415.002"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/17495242/"} external>{"17495242"}</A>{"."}</li><li id={"ref-4"}>{"Romani L, Bistoni F, Gaziano R, et al. Thymosin alpha 1 activates dendritic cells for antifungal Th1 resistance through toll-like receptor signaling. Blood. 2004;103:4232–4239."}{" DOI: "}<A href={"https://doi.org/10.1182/blood-2003-11-4036"} external>{"10.1182/blood-2003-11-4036"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/14982877/"} external>{"14982877"}</A>{"."}</li><li id={"ref-5"}>{"Romani L, Bistoni F, Perruccio K, et al. Thymosin alpha1 activates dendritic cell tryptophan catabolism and establishes a regulatory environment for balance of inflammation and tolerance. Blood. 2006;108:2265–2274."}{" DOI: "}<A href={"https://doi.org/10.1182/blood-2006-02-004762"} external>{"10.1182/blood-2006-02-004762"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/16741252/"} external>{"16741252"}</A>{"."}</li></OL>,
    relatedProducts: <section className="bg-white border border-navy-deep/10 p-6 md:p-8"><div className="text-[10px] font-bold tracking-widest text-gold mb-3">RESEARCH USE ONLY</div><Prose><P>{"For in-vitro laboratory research use only. Not for human or animal consumption, diagnosis, or therapeutic use. Not a medicine, food or dietary supplement."}</P><P><strong>{"Catalogue entry:"}</strong>{" "}<A href={"/products/thymosin-alpha-1"}>{"Thymosin Alpha-1 research peptide product page"}</A></P><P>{"Also listed in the "}<A href={"/shop/thymosins-peptide-fragments"}>{"Thymosins & Peptide Fragments"}</A>{" category."}</P></Prose></section>,
    lastUpdated: PUBLISHED,
  };
}

const igf_lr3_FAQS: { question: string; answer: string }[] = [
  {
    "question": "What does \"LR3\" mean?",
    "answer": "\"Long\" refers to the N-terminal extension, and \"R3\" to arginine at position 3 in place of glutamate [1]."
  },
  {
    "question": "Why is it used in cell culture?",
    "answer": "Its reduced affinity for IGF-binding proteins makes it useful where IGFBPs are present in the medium or secreted by the cells [1]."
  }
];

const igf_lr3_META = {
  "slug": "igf-lr3",
  "title": "IGF-1 LR3",
  "seoTitle": "IGF-1 LR3: research reference | Oxford Research Peptides",
  "path": "/compounds/igf-lr3",
  "shortDescription": "IGF-1 LR3 is an 83-residue recombinant IGF-1 analogue with reduced IGFBP binding. Structure, receptor pharmacology, cell-culture use. Research use only.",
  "aliases": [
    "Long R3 IGF-I",
    "LR3-IGF-I",
    "Long [Arg3]-IGF-I"
  ],
  "molecularFormula": null,
  "molecularWeight": null,
  "cas": null,
  "datePublished": "2026-12-04",
  "dateModified": "2026-12-04"
} as const;

function igf_lr3(): CompoundLayoutProps {
  return {
    name: "IGF-1 LR3",
    eyebrow: "COMPOUND PROFILE",
    aliases: "Long R3 IGF-I, LR3-IGF-I, Long [Arg3]-IGF-I",
    quickDefinition: "IGF-1 LR3 is an 83-amino-acid recombinant analogue of human insulin-like growth factor 1 (IGF-1). It carries an N-terminal extension and a Glu3→Arg substitution that reduce its affinity for IGF-binding proteins. This page covers receptor pharmacology and cell-culture context only.",
    overview: <Prose><P>{"IGF-1 LR3 was described in the early 1990s by Francis and colleagues as one of a series of recombinant IGF-I fusion-peptide analogues, expressed in Escherichia coli and folded from the reduced, denatured state "}<Cite ns={[1]} />{". The \"Long\" prefix refers to the N-terminal extension and \"R3\" to the arginine substituted at position 3. The analogues were used to examine the relative importance of receptor binding and IGF-binding-protein (IGFBP) binding for potency in cell-based assays "}<Cite ns={[1]} />{"."}</P><P>{"This reference summarises the identity, receptor pharmacology and cell-culture research context of IGF-1 LR3. It does not summarise animal or human studies and does not discuss any physiological outcome."}</P></Prose>,
    identity: <Prose><H3>{"At a glance"}</H3><UL><li>{"Class: recombinant IGF-1 analogue (single-chain polypeptide)"}</li><li>{"Residue count: 83 (70 residues of the IGF-1 sequence plus a 13-residue extension)"}</li><li>{"Disulfide bonds: three, as in native IGF-1"}</li><li>{"Format: lyophilised solid"}</li></UL></Prose>,
    chemicalMetadata: <Prose><UL><li>{"Sequence: MFPAMPLSSLFVN–GPRTLCGAELVDALQFVCGDRGFYFNKPTGYGSSSRRAPQTGIVDECCFRSCDLRRLEMYCAPLKPAKSA"}</li><li>{"Calculated average molecular weight: approximately 9111.5 Da (fully oxidised, three disulfides)"}</li><li>{"Modifications: Glu3→Arg substitution in the IGF-1 region; N-terminal extension (11 residues from methionyl porcine growth hormone plus Val–Asn)"}</li></UL><P>{"The IGF-1 region follows the mature human IGF-1 chain (UniProt P05019, residues 49–118), with position 3 changed from glutamate to arginine. Francis and colleagues describe the extension as the first 11 residues of methionyl porcine growth hormone followed by Val–Asn, and the Arg3 substitution "}<Cite ns={[1]} />{". The molecular weight is calculated from the sequence and has not been taken from a published measurement."}</P></Prose>,
    pharmacology: <Prose><P>{"IGF-1 acts on the type 1 IGF receptor (IGF1R), a homodimeric receptor tyrosine kinase that can also be activated by IGF-2 and insulin "}<Cite ns={[2]} />{". Cryo-EM work shows that only one IGF-1 molecule binds the asymmetric, Γ-shaped dimer, and that binding involves the L1 and CR domains of one protomer and the α-CT and FnIII-1 domains of the other "}<Cite ns={[2]} />{". Crystal structures of the ectodomain in complex with IGF-1 indicate that ligand binding separates receptor domains by an induced-fit mechanism "}<Cite ns={[3]} />{"."}</P><P>{"In extracellular fluids and culture media, IGF-1 is also bound by IGF-binding proteins, which can impede its access to IGF1R. IGFBPs can also have IGF-independent signalling roles "}<Cite ns={[4]} />{". Studies with IGF-1 analogues showed that the regions of IGF-1 responsible for binding IGFBP-1 and for binding human serum binding proteins are distinct but overlapping, and that both are distinct from the type 1 receptor binding sites "}<Cite ns={[5]} />{". This distinction is why analogues with reduced IGFBP binding are used to examine IGFBP contributions in culture."}</P></Prose>,
    researchApplications: <Prose><UL><li>{"Potency comparisons in cell-based assays. In L6 rat cell cultures, the Long IGF-I analogues were more potent than authentic IGF-1 in cell-based DNA-synthesis readouts. In cell lines that secrete IGFBPs, Long [Arg3]-IGF-I and des(1-3)IGF-I were the most potent, ahead of Long [Gly3]-IGF-I, Long IGF-I and authentic IGF-1 "}<Cite ns={[1]} />{"."}</li><li>{"IGFBP-dependence experiments. Analogues with reduced IGFBP affinity were compared with IGF-1 in the presence and absence of added IGFBP-1 to study how binding proteins modulate cellular responses "}<Cite ns={[5]} />{"."}</li></UL><P>{"Assay conditions, cell lines and concentrations should be taken from the methods of the papers being followed, not from this page."}</P></Prose>,
    laboratoryMethodology: <Prose><P>{"Peptide and protein reference material is typically characterised by orthogonal methods:"}</P><UL><li>{"Reversed-phase HPLC with UV detection (214 nm and 280 nm) to resolve the main peak from folding variants and truncated forms. Disulfide-bonded polypeptides of this size can show multiple closely eluting species, so gradient conditions are method-specific."}</li><li>{"Mass spectrometry for identity on the intact molecule. Because the calculated average mass is about 9111.5 Da, a series of multiply charged ions is expected, and deconvolution gives the neutral mass."}</li></UL><P>{"Lot-specific identity and purity data belong in the certificate of analysis supplied with the material, and are not stated here."}</P></Prose>,
    storage: <Prose><P>{"IGF-1 LR3 is supplied as a lyophilised solid. In general laboratory practice, lyophilised proteins are kept dry and protected from moisture and light. The sealed vial is allowed to reach room temperature before opening to limit condensation. Reconstituted solutions are prepared according to the supplier's documentation, aliquoted, and repeated freeze–thaw cycles are avoided. Growth factors can adsorb to labware at low concentrations, so low-binding tubes, and in some protocols a carrier protein, are commonly used. Storage temperature and shelf life should be taken from the documentation supplied with the batch. See the "}<A href={"/research-hub/guides/laboratory-storage-guide"}>{"Laboratory Storage Guide"}</A>{" and "}<A href={"/research-hub/guides/laboratory-reconstitution-guide"}>{"Laboratory Reconstitution Guide"}</A>{"."}</P></Prose>,
    evidenceSummary: <Prose><UL><li>{"Potency findings depend on the cell line, because IGFBP secretion varies between cell types."}</li><li>{"The original analogue characterisation dates from 1992, and the sequence details in this page rely on that paper and on database sequence records."}</li><li>{"Cell-culture findings are not claims about any catalogue item."}</li></UL></Prose>,
    faqs: <Prose><P><strong>{"What does \"LR3\" mean?"}</strong>{" \"Long\" refers to the N-terminal extension, and \"R3\" to arginine at position 3 in place of glutamate "}<Cite ns={[1]} />{"."}</P><P><strong>{"Why is it used in cell culture?"}</strong>{" Its reduced affinity for IGF-binding proteins makes it useful where IGFBPs are present in the medium or secreted by the cells "}<Cite ns={[1]} />{"."}</P></Prose>,
    references: <OL><li id={"ref-1"}>{"Francis GL, Ross M, Ballard FJ, et al. Novel recombinant fusion protein analogues of insulin-like growth factor (IGF)-I indicate the relative importance of IGF-binding protein and receptor binding for enhanced biological potency. Journal of Molecular Endocrinology. 1992;8:213–223."}{" DOI: "}<A href={"https://doi.org/10.1677/jme.0.0080213"} external>{"10.1677/jme.0.0080213"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/1378742/"} external>{"1378742"}</A>{"."}</li><li id={"ref-2"}>{"Li J, Choi E, Yu H, Bai XC. Structural basis of the activation of type 1 insulin-like growth factor receptor. Nature Communications. 2019;10:4567."}{" DOI: "}<A href={"https://doi.org/10.1038/s41467-019-12564-0"} external>{"10.1038/s41467-019-12564-0"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/31594955/"} external>{"31594955"}</A>{"."}</li><li id={"ref-3"}>{"Xu Y, Kong GK, Menting JG, et al. How ligand binds to the type 1 insulin-like growth factor receptor. Nature Communications. 2018;9:821."}{" DOI: "}<A href={"https://doi.org/10.1038/s41467-018-03219-7"} external>{"10.1038/s41467-018-03219-7"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/29483580/"} external>{"29483580"}</A>{"."}</li><li id={"ref-4"}>{"Baxter RC. Signaling pathways of the insulin-like growth factor binding proteins. Endocrine Reviews. 2023;44:753–778."}{" DOI: "}<A href={"https://doi.org/10.1210/endrev/bnad008"} external>{"10.1210/endrev/bnad008"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/36974712/"} external>{"36974712"}</A>{"."}</li><li id={"ref-5"}>{"Clemmons DR, Cascieri MA, Camacho-Hubner C, et al. Discrete alterations of the insulin-like growth factor I molecule which alter its affinity for insulin-like growth factor-binding proteins result in changes in bioactivity. Journal of Biological Chemistry. 1990;265:12210–12216."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/1695626/"} external>{"1695626"}</A>{"."}</li></OL>,
    relatedProducts: <section className="bg-white border border-navy-deep/10 p-6 md:p-8"><div className="text-[10px] font-bold tracking-widest text-gold mb-3">RESEARCH USE ONLY</div><Prose><P>{"For in-vitro laboratory research use only. Not for human or animal consumption, diagnosis, or therapeutic use. Not a medicine, food or dietary supplement."}</P><P><strong>{"Catalogue entry:"}</strong>{" "}<A href={"/products/igf-lr3"}>{"IGF-1 LR3 research peptide product page"}</A></P><P>{"Also listed in the "}<A href={"/shop/growth-hormone-research"}>{"Growth Hormone & Growth Factor Research"}</A>{" category."}</P></Prose></section>,
    lastUpdated: PUBLISHED,
  };
}

const vip_FAQS: { question: string; answer: string }[] = [
  {
    "question": "Which receptors does VIP act on?",
    "answer": "VPAC1 and VPAC2 with high affinity. PAC1 is selective for PACAP [3]."
  },
  {
    "question": "Is VIP amidated?",
    "answer": "Yes. The precursor annotation lists the C-terminal asparagine as amidated, so the molecular weight differs from the free-acid form."
  }
];

const vip_META = {
  "slug": "vip",
  "title": "VIP",
  "seoTitle": "VIP: research reference | Oxford Research Peptides",
  "path": "/compounds/vip",
  "shortDescription": "VIP (vasoactive intestinal peptide) is a 28-residue neuropeptide acting on VPAC receptors. Sequence, receptor pharmacology, analysis. Research use only.",
  "aliases": [
    "Vasoactive intestinal peptide",
    "Vasoactive intestinal polypeptide"
  ],
  "molecularFormula": null,
  "molecularWeight": null,
  "cas": null,
  "datePublished": "2026-12-04",
  "dateModified": "2026-12-04"
} as const;

function vip(): CompoundLayoutProps {
  return {
    name: "VIP",
    eyebrow: "COMPOUND PROFILE",
    aliases: "Vasoactive intestinal peptide, Vasoactive intestinal polypeptide",
    quickDefinition: "VIP (vasoactive intestinal peptide) is a 28-amino-acid, C-terminally amidated neuropeptide that acts as an agonist at the class B G protein-coupled receptors VPAC1 and VPAC2. It is studied in receptor-binding and cyclic AMP signalling assays.",
    overview: <Prose><P>{"VIP was isolated from hog small intestine by Said and Mutt in 1970 as a polypeptide of 28 amino acid residues, chemically distinct from the kinins, substance P, glucagon and secretin "}<Cite ns={[1]} />{". The amino-acid sequence of the porcine peptide was published by Mutt and Said in 1974 "}<Cite ns={[2]} />{". VIP and the related peptide PACAP belong to a superfamily of structurally related peptide hormones that also includes glucagon, secretin and growth hormone-releasing hormone "}<Cite ns={[3]} />{"."}</P><P>{"This reference summarises the published identity, receptor pharmacology and in-vitro research context of VIP for laboratory researchers. It does not discuss use in people or animals."}</P></Prose>,
    identity: <Prose><H3>{"At a glance"}</H3><UL><li>{"Class: 28-residue amidated neuropeptide"}</li><li>{"Receptors in the literature: VPAC1 and VPAC2 (high affinity); PAC1 is reported as PACAP-selective "}<Cite ns={[3]} /></li><li>{"Format: lyophilised solid"}</li></UL></Prose>,
    chemicalMetadata: <Prose><UL><li>{"Sequence: His–Ser–Asp–Ala–Val–Phe–Thr–Asp–Asn–Tyr–Thr–Arg–Leu–Arg–Lys–Gln–Met–Ala–Val–Lys–Lys–Tyr–Leu–Asn–Ser–Ile–Leu–Asn–NH2"}</li><li>{"Residue count: 28"}</li><li>{"Calculated average molecular weight: approximately 3325.8 Da (C-terminal amide)"}</li><li>{"Modification: C-terminal amide; one methionine residue (position 17)"}</li></UL><P>{"The sequence corresponds to residues 125–152 of the human VIP precursor (UniProt P01282), where the C-terminal asparagine is annotated as amidated. The molecular weight is calculated from the sequence and has not been taken from a published measurement."}</P></Prose>,
    pharmacology: <Prose><P>{"VIP and PACAP act through three class B (secretin-receptor-like) G protein-coupled receptors: VPAC1, VPAC2 and PAC1. VPAC1 and VPAC2 respond to both VIP and PACAP with high affinity, whereas PAC1 is selective for PACAP "}<Cite ns={[3]} />{"."}</P><P>{"The first VIP receptor to be cloned was isolated from a rat lung cDNA library. When expressed in mouse COP cells it bound VIP and stimulated adenylate cyclase, which places it among the Gs-coupled receptors. The 459-residue protein was structurally related to the secretin, calcitonin and parathyroid hormone receptors "}<Cite ns={[4]} />{". For VPAC1, the N-terminal ectodomain has a crucial role in VIP recognition. It is structured as a \"Sushi\" domain, and VIP interacts with it, as shown by mutagenesis, photoaffinity labelling, NMR and molecular modelling "}<Cite ns={[5]} />{". A cryo-EM structure of human VPAC1 bound to PACAP27 and the Gs heterotrimer shows the ligand's N-terminus inserting into the transmembrane ligand-binding pocket "}<Cite ns={[6]} />{". That study used PACAP27 rather than VIP."}</P></Prose>,
    researchApplications: <Prose><UL><li>{"Receptor-expressing cell lines. Binding and adenylate cyclase or cyclic AMP accumulation assays in cells expressing cloned VPAC receptors "}<Cite ns={[4]} />{"."}</li><li>{"Structure–function studies. Receptor mutagenesis, photoaffinity labelling and modelling to map ligand contacts "}<Cite ns={[5]} />{"."}</li><li>{"Signal-transduction work. Reviews describe coupling of VPAC1, VPAC2 and PAC1 to downstream pathways in cell systems "}<Cite ns={[3, 5]} />{"."}</li></UL><P>{"Assay conditions, cell lines and concentrations should be taken from the methods of the papers being followed, not from this page."}</P></Prose>,
    laboratoryMethodology: <Prose><P>{"Peptide reference material is typically characterised by two orthogonal methods:"}</P><UL><li>{"Reversed-phase HPLC with UV detection at 214 nm for the peptide bond. The sequence contains two tyrosines and one phenylalanine, so 280 nm absorbance is weak. HPLC is used to resolve the main peak from synthesis-related impurities."}</li><li>{"Mass spectrometry for identity. A 28-residue peptide gives multiply charged ions, and deconvolution gives the neutral mass for comparison with the calculated value of about 3325.8 Da. The single methionine can oxidise to the sulfoxide, which adds about 16 Da and is a common impurity peak to look for."}</li></UL><P>{"Lot-specific identity and purity data belong in the certificate of analysis supplied with the material, and are not stated here."}</P></Prose>,
    storage: <Prose><P>{"VIP is supplied as a lyophilised solid. In general laboratory practice, lyophilised peptides are kept dry and protected from moisture and light, and the sealed vial is allowed to reach room temperature before opening. Solutions are prepared shortly before use, and repeated freeze–thaw cycles are avoided."}</P><P>{"VIP in dilute solution has been reported to undergo spontaneous hydrolysis in neutral aqueous buffer at 38 °C. Cleavage at five peptide bonds clustered between residues 17 and 25 was identified "}<Cite ns={[7]} />{". That study used radiolabelled peptide at picomolar to nanomolar concentrations, so it should not be taken as a stability specification for other conditions. Storage temperature and shelf life should be taken from the documentation supplied with the batch. See the "}<A href={"/research-hub/guides/laboratory-storage-guide"}>{"Laboratory Storage Guide"}</A>{" and "}<A href={"/research-hub/guides/laboratory-reconstitution-guide"}>{"Laboratory Reconstitution Guide"}</A>{"."}</P></Prose>,
    evidenceSummary: <Prose><UL><li>{"Receptor identification and structure–function work are peer-reviewed and extensively studied, but specific numerical values (affinity, potency) depend on cell system, species and assay format."}</li><li>{"The cryo-EM structure cited here is of VPAC1 with PACAP27, not VIP, so ligand-contact details for VIP rely on the mutagenesis and modelling literature."}</li><li>{"Cell-culture findings are not claims about any catalogue item."}</li></UL></Prose>,
    faqs: <Prose><P><strong>{"Which receptors does VIP act on?"}</strong>{" VPAC1 and VPAC2 with high affinity. PAC1 is selective for PACAP "}<Cite ns={[3]} />{"."}</P><P><strong>{"Is VIP amidated?"}</strong>{" Yes. The precursor annotation lists the C-terminal asparagine as amidated, so the molecular weight differs from the free-acid form."}</P></Prose>,
    references: <OL><li id={"ref-1"}>{"Said SI, Mutt V. Polypeptide with broad biological activity: isolation from small intestine. Science. 1970;169:1217–1218."}{" DOI: "}<A href={"https://doi.org/10.1126/science.169.3951.1217"} external>{"10.1126/science.169.3951.1217"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/5450698/"} external>{"5450698"}</A>{"."}</li><li id={"ref-2"}>{"Mutt V, Said SI. Structure of the porcine vasoactive intestinal octacosapeptide. The amino-acid sequence. Use of kallikrein in its determination. European Journal of Biochemistry. 1974;42:581–589."}{" DOI: "}<A href={"https://doi.org/10.1111/j.1432-1033.1974.tb03373.x"} external>{"10.1111/j.1432-1033.1974.tb03373.x"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/4829446/"} external>{"4829446"}</A>{"."}</li><li id={"ref-3"}>{"Harmar AJ, Fahrenkrug J, Gozes I, et al. Pharmacology and functions of receptors for vasoactive intestinal peptide and pituitary adenylate cyclase-activating polypeptide: IUPHAR review 1. British Journal of Pharmacology. 2012;166:4–17."}{" DOI: "}<A href={"https://doi.org/10.1111/j.1476-5381.2012.01871.x"} external>{"10.1111/j.1476-5381.2012.01871.x"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/22289055/"} external>{"22289055"}</A>{"."}</li><li id={"ref-4"}>{"Ishihara T, Shigemoto R, Mori K, et al. Functional expression and tissue distribution of a novel receptor for vasoactive intestinal polypeptide. Neuron. 1992;8:811–819."}{" DOI: "}<A href={"https://doi.org/10.1016/0896-6273(92)90101-i"} external>{"10.1016/0896-6273(92)90101-i"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/1314625/"} external>{"1314625"}</A>{"."}</li><li id={"ref-5"}>{"Couvineau A, Laburthe M. VPAC receptors: structure, molecular pharmacology and interaction with accessory proteins. British Journal of Pharmacology. 2012;166:42–50."}{" DOI: "}<A href={"https://doi.org/10.1111/j.1476-5381.2011.01676.x"} external>{"10.1111/j.1476-5381.2011.01676.x"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/21951273/"} external>{"21951273"}</A>{"."}</li><li id={"ref-6"}>{"Duan J, Shen DD, Zhou XE, et al. Cryo-EM structure of an activated VIP1 receptor-G protein complex revealed by a NanoBiT tethering strategy. Nature Communications. 2020;11:4121."}{" DOI: "}<A href={"https://doi.org/10.1038/s41467-020-17933-8"} external>{"10.1038/s41467-020-17933-8"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/32807782/"} external>{"32807782"}</A>{"."}</li><li id={"ref-7"}>{"Mody R, Tramontano A, Paul S. Spontaneous hydrolysis of vasoactive intestinal peptide in neutral aqueous solution. International Journal of Peptide and Protein Research. 1994;44:441–447."}{" DOI: "}<A href={"https://doi.org/10.1111/j.1399-3011.1994.tb00180.x"} external>{"10.1111/j.1399-3011.1994.tb00180.x"}</A>{"."}{" PMID: "}<A href={"https://pubmed.ncbi.nlm.nih.gov/7896502/"} external>{"7896502"}</A>{"."}</li></OL>,
    relatedProducts: <section className="bg-white border border-navy-deep/10 p-6 md:p-8"><div className="text-[10px] font-bold tracking-widest text-gold mb-3">RESEARCH USE ONLY</div><Prose><P>{"For in-vitro laboratory research use only. Not for human or animal consumption, diagnosis, or therapeutic use. Not a medicine, food or dietary supplement."}</P><P><strong>{"Catalogue entry:"}</strong>{" "}<A href={"/products/vip"}>{"VIP research peptide product page"}</A></P><P>{"Also listed in the "}<A href={"/shop/neuropeptide-research"}>{"Neuropeptide Research"}</A>{" category."}</P></Prose></section>,
    lastUpdated: PUBLISHED,
  };
}

export const compoundProfileRegistry: Record<
  string,
  { build: () => CompoundLayoutProps; faqs: { question: string; answer: string }[]; meta: any }
> = {
  "ghrp-2": { build: ghrp_2, faqs: ghrp_2_FAQS, meta: ghrp_2_META },
  "gonadorelin": { build: gonadorelin, faqs: gonadorelin_FAQS, meta: gonadorelin_META },
  "eloralintide": { build: eloralintide, faqs: eloralintide_FAQS, meta: eloralintide_META },
  "thymosin-alpha-1": { build: thymosin_alpha_1, faqs: thymosin_alpha_1_FAQS, meta: thymosin_alpha_1_META },
  "igf-lr3": { build: igf_lr3, faqs: igf_lr3_FAQS, meta: igf_lr3_META },
  "vip": { build: vip, faqs: vip_FAQS, meta: vip_META },
};
