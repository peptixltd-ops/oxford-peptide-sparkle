// Per-compound research context for product pages (wording-variation, 5 Dec 2026).
// `cls` and `area` feed the technical-data rows and the varied boilerplate; `ctx` is a short
// compound-specific paragraph. `variant` (0-3) optionally pins which boilerplate phrasing a product uses,
// so that near-twin products (e.g. GHRP-2 / GHRP-6) never share the same wording. Strictly in-vitro research-use wording; no dosing, health or
// human-use claims. Rendered by components/product-technical-data.tsx.
export type ProductContext = { cls: string; area: string; ctx?: string; variant?: number };

export const PRODUCT_CONTEXT: Record<string, ProductContext> = {
  "retatrutide": { cls: "triple GLP-1R, GIPR and GCGR agonist peptide", area: "incretin and glucagon receptor assays" },
  "tirz": { cls: "dual GIPR and GLP-1R agonist peptide", area: "incretin receptor assays" },
  "bpc-157": { cls: "synthetic pentadecapeptide", area: "gastric-peptide and cell-culture assays" },
  "ghk-cu": {
    cls: "copper-binding tripeptide complex",
    area: "copper-peptide chemistry and cell-culture assays",
    ctx: "GHK is the tripeptide glycyl-L-histidyl-L-lysine, first isolated from human plasma, and it binds copper(II) with high affinity to form the GHK-Cu complex. In the laboratory the complex is used to study copper coordination, the redox behaviour of copper-peptide species and gene-expression responses in cultured fibroblast and keratinocyte models.",
  },
  "mots-c": {
    cls: "16-amino-acid mitochondrial-derived peptide",
    area: "mitochondrial-derived peptide and AMPK signalling assays",
    ctx: "MOTS-c is a 16-amino-acid peptide encoded within the mitochondrial 12S rRNA gene, one of a small group of mitochondrial-derived peptides. Published cell work links it to AMPK signalling and to folate and one-carbon metabolism, so it is used as a defined peptide in mitochondrial and metabolic cell-culture models.",
  },
  "bacteriostatic-water": {
    cls: "sterile water with 0.9% benzyl alcohol",
    area: "reconstitution of lyophilised peptides",
    ctx: "Bacteriostatic water is sterile water containing 0.9% benzyl alcohol, a preservative that inhibits bacterial growth in a vial that is punctured more than once. Laboratories use it as a diluent when a lyophilised peptide will be sampled repeatedly, and the preservative should be considered before choosing it as a diluent for cell-based assays.",
  },
  "nad": {
    cls: "dinucleotide coenzyme",
    area: "redox biochemistry and NAD+-dependent enzyme assays",
    ctx: "NAD+ (nicotinamide adenine dinucleotide) is a dinucleotide coenzyme that carries electrons in cellular redox reactions and is a substrate for sirtuins, PARP enzymes and CD38. A defined NAD+ standard is used as a cofactor in enzyme-kinetics work and as a calibration reference in assays that measure NAD+-dependent activity.",
  },
  "bpc-tb500": {
    variant: 3,
    cls: "two-peptide reference blend",
    area: "combined reference-peptide assays",
    ctx: "This blend pairs BPC-157, a synthetic pentadecapeptide whose sequence derives from a protein found in gastric juice, with TB-500, a synthetic peptide based on thymosin beta-4. The two are normally studied in separate laboratory models, so a blend lets a protocol include both reference peptides from a single vial.",
  },
  "ipamorelin": {
    cls: "pentapeptide ghrelin receptor agonist",
    area: "GHS-R1a binding and calcium-signalling assays",
    ctx: "Ipamorelin is a synthetic pentapeptide (Aib-His-D-2-Nal-D-Phe-Lys-NH2) that binds the growth hormone secretagogue receptor 1a, the ghrelin receptor. Published animal work describes it as more selective than earlier GHRPs, with little effect on cortisol or ACTH, which makes it a common comparator in secretagogue-receptor pharmacology.",
  },
  "selank": {
    cls: "heptapeptide tuftsin analogue",
    area: "neuropeptide stability and signalling research",
    ctx: "Selank is the synthetic heptapeptide Thr-Lys-Pro-Arg-Pro-Gly-Pro, a tuftsin analogue extended with a Pro-Gly-Pro tail designed to slow enzymatic breakdown. That tail makes it a useful model for peptidase-stability studies, and published work has looked at cytokine and neuronal gene expression in experimental systems.",
  },
  "tesamorelin": {
    cls: "44-amino-acid GHRH analogue",
    area: "GHRH receptor and cyclic AMP assays",
    ctx: "Tesamorelin is a synthetic 44-amino-acid analogue of human growth hormone-releasing hormone carrying an N-terminal trans-3-hexenoyl group that slows cleavage by dipeptidyl peptidase IV. In the laboratory it is used to study GHRH receptor binding and the cyclic AMP response in pituitary-derived cells.",
  },
  "klow": {
    cls: "four-peptide reference blend",
    area: "multi-peptide stability and handling studies",
    ctx: "KLOW combines four reference peptides: KPV, a fragment of alpha-MSH; LL-37, the human cathelicidin; GHK-Cu, a copper-binding tripeptide; and TB-500, a peptide based on thymosin beta-4. The spread of charge, length and metal binding across the four makes the blend relevant to studies of multi-peptide handling and stability.",
  },
  "glow": {
    variant: 0,
    cls: "three-peptide reference blend",
    area: "multi-peptide stability and handling studies",
    ctx: "GLOW combines three reference peptides: GHK-Cu, a copper-binding tripeptide; BPC-157, a synthetic pentadecapeptide; and TB-500, a peptide based on thymosin beta-4. Because the components differ in size and in whether they carry copper, the blend is of interest in work on how peptides behave together in one solution.",
  },
  "tb-500": {
    cls: "thymosin beta-4 fragment peptide",
    area: "actin-binding and cell-migration assays",
    ctx: "TB-500 is described as a synthetic fragment of thymosin beta-4, a 43-amino-acid actin-sequestering protein. The actin-binding region, residues 17 to 23 (LKKTETQ), is the usual focus of in-vitro work on actin dynamics and cell migration.",
  },
  "igf-lr3": {
    cls: "83-amino-acid IGF-1 analogue",
    area: "IGF-1 receptor signalling in cell culture",
    ctx: "IGF-1 LR3 is an 83-amino-acid analogue of human insulin-like growth factor 1 with an Arg3 substitution and a 13-residue N-terminal extension. These changes sharply reduce binding to IGF-binding proteins while keeping affinity for the IGF-1 receptor, so it acts as a more persistent IGF-1R agonist in culture.",
  },
  "cagrilintide": {
    cls: "acylated amylin analogue",
    area: "amylin and calcitonin receptor assays",
    ctx: "Cagrilintide is an acylated analogue of human amylin, and the lipid modification supports albumin binding and slows clearance. It acts at amylin receptors, which are heterodimers of the calcitonin receptor and a RAMP protein, and at the calcitonin receptor itself, so it serves as a reference ligand in amylin-family pharmacology.",
  },
  "ss-31": {
    cls: "mitochondria-targeted tetrapeptide",
    area: "mitochondrial membrane and respiration studies",
    ctx: "SS-31 is a four-residue synthetic peptide (D-Arg-Dmt-Lys-Phe-NH2) with alternating basic and aromatic residues. Published work reports that it associates with cardiolipin in the inner mitochondrial membrane, and it is used in isolated-mitochondria and cell models of membrane structure and respiration.",
  },
  "pt-141": {
    cls: "cyclic heptapeptide melanocortin ligand",
    area: "melanocortin receptor subtype assays",
    ctx: "PT-141 is a cyclic heptapeptide that differs from Melanotan 2 by a free C-terminal carboxylic acid in place of the amide. It is an agonist at several melanocortin receptor subtypes, mainly MC3R and MC4R, and is used in binding and cyclic AMP assays that compare those subtypes.",
  },
  "semax": {
    cls: "heptapeptide ACTH(4-10) analogue",
    area: "neurotrophin expression in neuronal-cell models",
    ctx: "Semax is the synthetic heptapeptide Met-Glu-His-Phe-Pro-Gly-Pro, built from the ACTH(4-10) fragment with a C-terminal Pro-Gly-Pro tail that slows degradation. It lacks the corticotropic activity of full-length ACTH, and published laboratory work has examined neurotrophin expression, such as BDNF, in neuronal-cell and tissue models.",
  },
  "eloralintide": {
    cls: "amylin receptor agonist peptide",
    area: "amylin receptor and cyclic AMP assays",
    ctx: "Eloralintide is described in the literature as an amylin receptor agonist. Amylin receptors are heterodimers of the calcitonin receptor and a RAMP accessory protein, so cell lines co-expressing these components are the usual assay format for ligands of this class.",
  },
  "melanotan-2": {
    cls: "cyclic lactam heptapeptide, alpha-MSH analogue",
    area: "non-selective melanocortin receptor assays",
    ctx: "Melanotan 2 is the cyclic lactam heptapeptide Ac-Nle-cyclo[Asp-His-D-Phe-Arg-Trp-Lys]-NH2, in which a bridge between Asp and Lys constrains the His-Phe-Arg-Trp core of alpha-MSH. The constraint and the D-Phe residue raise potency and stability compared with native alpha-MSH, and it binds MC1R, MC3R, MC4R and MC5R.",
  },
  "melanotan-1": {
    cls: "linear 13-residue alpha-MSH analogue",
    area: "MC1R binding and signalling assays",
    ctx: "Melanotan 1 is [Nle4, D-Phe7]-alpha-MSH, a linear 13-residue analogue with norleucine in place of methionine at position 4 and D-phenylalanine in place of L-phenylalanine at position 7. These substitutions make it more resistant to enzymatic breakdown and more potent at MC1R than native alpha-MSH, which suits it to use as an MC1R reference ligand.",
  },
  "cjc-1295-ipamorelin": {
    cls: "GHRH analogue and ghrelin receptor agonist blend",
    area: "dual-pathway pituitary-cell assays",
    ctx: "In this blend CJC-1295 acts at the GHRH receptor, which couples to Gs and raises cyclic AMP, while ipamorelin acts at the ghrelin receptor GHS-R1a, which signals mainly through Gq and calcium. Pairing them lets one vial serve experiments that read both pathways, for example in pituitary-derived cell lines.",
  },
  "kpv": {
    cls: "C-terminal alpha-MSH tripeptide",
    area: "minimal-sequence melanocortin signalling assays",
    ctx: "KPV is the C-terminal tripeptide of alpha-MSH, residues 11 to 13 (Lys-Pro-Val). Published cell work reports activity through MC1R and uptake through the peptide transporter PepT1 in some models, and it serves as a minimal sequence when mapping which part of alpha-MSH drives a given response.",
  },
  "snap-8": {
    cls: "acetylated octapeptide modelled on SNAP-25",
    area: "SNARE complex and vesicle-fusion assays",
    ctx: "SNAP-8 is an acetylated octapeptide whose sequence mirrors the N-terminal end of SNAP-25, one of the three SNARE proteins, with syntaxin and VAMP, that drive vesicle fusion. It is used in biochemical assays that test whether a SNAP-25-like sequence can compete for SNARE complex assembly.",
  },
  "aod-9604": {
    cls: "modified growth hormone fragment (176-191)",
    area: "adipocyte and lipid-metabolism cell models",
    ctx: "AOD-9604 is a modified version of the 176 to 191 region of human growth hormone with an added N-terminal tyrosine, and it keeps the disulfide bridge found in that region of the native hormone. Because it carries none of the rest of the hormone, it is used to separate fragment-specific effects from those of the full-length protein.",
  },
  "dsip": {
    cls: "nonapeptide neuropeptide",
    area: "neuropeptide stability and degradation studies",
    ctx: "DSIP is the nonapeptide Trp-Ala-Gly-Gly-Asp-Ala-Ser-Gly-Glu, isolated in 1977 from the cerebral venous blood of rabbits. A dedicated receptor has not been firmly identified, and its short half-life in plasma makes it a frequent subject of peptide-stability and degradation studies.",
  },
  "kisspeptin-10": {
    cls: "C-terminal decapeptide of kisspeptin-54",
    area: "KISS1R inositol phosphate and calcium assays",
    ctx: "Kisspeptin-10 is the C-terminal decapeptide of kisspeptin-54 and keeps high affinity for KISS1R, a Gq-coupled receptor, so assays usually read inositol phosphate accumulation or intracellular calcium. Like other RF-amide peptides it is amidated at the C-terminus, which protects it from carboxypeptidases.",
  },
  "oxytocin-acetate": {
    cls: "cyclic nonapeptide hormone, acetate salt",
    area: "oxytocin and vasopressin receptor assays",
    ctx: "Oxytocin is the nonapeptide Cys-Tyr-Ile-Gln-Asn-Cys-Pro-Leu-Gly-NH2 with a disulfide bond joining the two cysteines. It differs from vasopressin at only two positions, so cross-reactivity at the vasopressin V1a receptor is a standard control in oxytocin receptor assays.",
  },
  "sermorelin-acetate": {
    cls: "GHRH(1-29) fragment, acetate salt",
    area: "GHRH receptor and cyclic AMP assays",
    ctx: "Sermorelin is the 29-residue N-terminal fragment of growth hormone-releasing hormone, GHRH(1-29)-NH2, the shortest sequence that keeps the full activity of the 44-residue native peptide. It binds the GHRH receptor and drives Gs-mediated cyclic AMP production, which makes it a standard reference ligand in pituitary-cell assays.",
  },
  "pinealon": {
    cls: "tripeptide bioregulator (Glu-Asp-Arg)",
    area: "short-peptide neuronal cell-culture models",
    ctx: "Pinealon (Glu-Asp-Arg) belongs to the short peptide bioregulators developed by Russian research groups. Published reports, mostly from those groups, describe it in neuronal cell cultures under oxidative stress, and independent replication is limited, so it is best treated as an exploratory research tool.",
  },
  "tesamorelin-ipamorelin": {
    cls: "GHRH analogue and ghrelin receptor agonist blend",
    area: "side-by-side GHRH and ghrelin receptor assays",
    ctx: "The blend sets tesamorelin, a 44-residue GHRH analogue stabilised by an N-terminal hexenoyl group, beside ipamorelin, a pentapeptide ghrelin receptor agonist. GHRH receptor activation runs through Gs and cyclic AMP and ghrelin receptor activation mainly through Gq and calcium, so the pair supports parallel readouts of two pathways.",
  },
  "cjc-1295-no-dac": {
    cls: "modified GRF(1-29) without DAC",
    area: "GHRH receptor signalling comparisons",
    ctx: "Modified GRF (1-29) differs from native GHRH(1-29) by four substitutions (D-Ala2, Gln8, Ala15 and Leu27) that reduce enzymatic and chemical degradation. Without the DAC group its half-life stays short, so it is a convenient comparator for experiments on how half-life extension changes GHRH receptor activity.",
  },
  "5-amino-1mq": {
    cls: "small-molecule NNMT inhibitor",
    area: "NNMT enzyme-inhibition and NAD+ pathway assays",
    ctx: "5-Amino-1MQ is 5-amino-1-methylquinolinium, a small, cell-permeable molecule reported to inhibit NNMT, the enzyme that methylates nicotinamide using S-adenosylmethionine. As a small molecule rather than a peptide, it is analysed and handled differently from the peptides in this catalogue.",
  },
  "acetic-acid-water": {
    cls: "0.6% acetic acid diluent",
    area: "dissolving basic peptides before assay",
    ctx: "A 0.6% acetic acid solution sits at roughly pH 2.9, which helps dissolve basic peptides that resist neutral water. It is normally diluted into assay buffer afterwards, because the acid can shift the pH in cell-based work.",
  },
  "ace-031": {
    cls: "soluble ActRIIB-Fc fusion protein",
    area: "TGF-beta family ligand-trapping assays",
    ctx: "ACE-031 fuses the extracellular domain of activin receptor type IIB to the Fc region of human IgG1, forming a soluble decoy receptor. It binds myostatin (GDF-8), GDF-11 and activins, keeping them from engaging membrane-bound ActRIIB, and serves as a reference for ligand trapping in TGF-beta family signalling assays.",
  },
  "ahk-cu": {
    cls: "copper(II) complex of Ala-His-Lys",
    area: "copper coordination and dermal cell-culture studies",
    ctx: "AHK-Cu is the copper(II) complex of the tripeptide Ala-His-Lys. Like GHK it binds copper through its histidine side chain and N-terminal amine, and with alanine in place of glycine at the first position it makes a close comparison for how one residue change affects copper coordination.",
  },
  "ara-290": {
    cls: "11-amino-acid erythropoietin-derived peptide",
    area: "innate repair receptor binding assays",
    ctx: "ARA-290 is an 11-amino-acid peptide (pyroglutamate-EQLERALNSS) designed from the helix B surface of erythropoietin. It binds the innate repair receptor, a heteromer of the erythropoietin receptor and CD131, but not the classical EPOR homodimer that drives erythropoiesis, so it is a selective tool for separating the two receptor forms.",
  },
  "cartalax": {
    cls: "tripeptide bioregulator (Ala-Glu-Asp)",
    area: "short-peptide chondrocyte culture models",
    ctx: "Cartalax is the tripeptide Ala-Glu-Asp, one of the short peptide bioregulators developed by Russian research groups. Reports describe it in chondrocyte and fibroblast cultures, mostly from the originating laboratories, and its small size suits studies of very short peptide uptake and stability.",
  },
  "glutathione": {
    cls: "gamma-glutamyl tripeptide thiol",
    area: "cellular redox and thiol chemistry assays",
    ctx: "Glutathione is gamma-L-glutamyl-L-cysteinyl-glycine, in which the glutamate is joined through its gamma-carboxyl group, an unusual bond that protects it from most peptidases. It cycles between reduced (GSH) and oxidised (GSSG) forms, and the GSH to GSSG ratio is a standard readout of cellular redox state in vitro.",
  },
  "gonadorelin": {
    cls: "synthetic GnRH decapeptide",
    area: "GnRH receptor assays in pituitary-derived cells",
    ctx: "Gonadorelin has the same sequence as native GnRH: pyroglutamyl-His-Trp-Ser-Tyr-Gly-Leu-Arg-Pro-Gly-NH2. The native peptide is cleared within minutes, so in cell culture the timing and pulsing of exposure matter when reading GnRH receptor responses such as inositol phosphate accumulation.",
  },
  "ll-37": {
    cls: "37-residue cationic cathelicidin peptide",
    area: "membrane-interaction and antimicrobial assays",
    ctx: "LL-37 is a 37-residue cationic peptide cleaved from the precursor hCAP18, the only cathelicidin found in humans. It folds into an amphipathic alpha-helix in membrane-like environments, and that structure underlies its interaction with bacterial membranes and with host receptors such as FPR2 in cell-based assays.",
  },
  "ovagen": {
    variant: 2,
    cls: "short peptide bioregulator",
    area: "short-peptide hepatic cell-culture models",
    ctx: "Ovagen is one of the short peptide bioregulators developed by Russian research groups. The published descriptions of its activity come mainly from those groups, so independent characterisation is limited, and it is supplied as a defined synthetic peptide for exploratory work in liver-derived cell models.",
  },
  "thymosin-alpha-1": {
    cls: "28-amino-acid thymic peptide",
    area: "Toll-like receptor and cytokine-release assays",
    ctx: "Thymosin alpha-1 is a 28-amino-acid, N-terminally acetylated peptide derived from the N-terminus of prothymosin alpha. It is reported to engage Toll-like receptors 2 and 9 on dendritic cells, and in culture it is used to examine cytokine release and antigen-presenting-cell maturation.",
  },
  "testagen": {
    cls: "tetrapeptide bioregulator (Lys-Glu-Asp-Gly)",
    area: "short-peptide endocrine cell-culture models",
    ctx: "Testagen is the tetrapeptide Lys-Glu-Asp-Gly, a member of the short peptide bioregulator family. Descriptions of its activity come mainly from the originating Russian laboratories, so independent characterisation is limited, and it is supplied as a defined sequence for exploratory cell-culture work.",
  },
  "vip": {
    cls: "28-residue amidated neuropeptide",
    area: "VPAC1 and VPAC2 receptor assays",
    ctx: "VIP is a 28-residue, C-terminally amidated peptide related to PACAP, secretin and glucagon. VPAC1 and VPAC2, both Gs-coupled class B receptors, respond to it with similar affinity, so assays often add subtype-selective ligands to tell them apart. Its half-life in plasma is only minutes, which is why handling and storage matter.",
  },
  "ghrp-2": {
    cls: "synthetic hexapeptide ghrelin receptor agonist",
    area: "GHS-R1a calcium-signalling comparisons",
    ctx: "GHRP-2 has the sequence D-Ala-D-2-Nal-Ala-Trp-D-Phe-Lys-NH2, with an unnatural D-2-naphthylalanine where GHRP-6 carries D-tryptophan. As a synthetic ligand of GHS-R1a it signals mainly through Gq and intracellular calcium, and it is typically tested alongside other secretagogues in binding assays.",
  },
  "ghrp-6": {
    variant: 3,
    cls: "synthetic hexapeptide ghrelin receptor agonist",
    area: "GHS-R1a pharmacology and receptor-discovery history",
    ctx: "GHRP-6 (His-D-Trp-Ala-Trp-D-Phe-Lys-NH2) was among the first synthetic growth hormone secretagogues described, and work with it led to the cloning of the ghrelin receptor GHS-R1a. It signals through Gq and calcium, and it has also been reported to bind CD36 in some cell types.",
  },
  "epitalon": {
    cls: "tetrapeptide bioregulator (Ala-Glu-Asp-Gly)",
    area: "telomerase-related and gene-expression cell-culture models",
    ctx: "Epitalon (also written epithalon) is the synthetic tetrapeptide Ala-Glu-Asp-Gly, one of the short peptide bioregulators developed by Russian research groups. It was designed on the basis of epithalamin, a peptide extract of the pineal gland. Published cell-culture work, largely from those groups and their collaborators, reports it in telomerase and gene-expression experiments in cultured cells, and few independent studies exist, so it is best treated as an exploratory research tool.",
  },
  "humanin": {
    cls: "24-residue mitochondrial-derived peptide",
    area: "mitochondrial-derived peptide and cellular stress-response assays",
    ctx: "Humanin is a 24-amino-acid peptide whose sequence is encoded by an open reading frame within the mitochondrial 16S rRNA gene (MT-RNR2). It was first reported in 2001 (Hashimoto et al.) and is one of a small group of mitochondrial-derived peptides alongside MOTS-c, which is encoded in the 12S rRNA gene. How the peptide is produced in cells is still under study. Published cell work describes it in apoptosis, oxidative-stress and endoplasmic-reticulum-stress models, so it is used as a defined reference peptide in cell-culture experiments. Reports vary by cell type and assay, and results apply to the system tested.",
  },
};
