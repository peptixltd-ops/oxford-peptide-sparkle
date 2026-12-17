// Research-area category pages for /shop/<slug> (Dec 2026).
// Neutral receptor / compound-class groupings only. No health, use or outcome wording.
// Grouping lives in this storefront data file (no Medusa backend changes), so rollback = remove this file + route.
// Excluded on purpose: retatrutide, tirzepatide, semaglutide (frozen pending solicitor review) and the
// empty tesamorelin-1 duplicate. EXCLUDED_FROM_CATEGORIES is enforced in getCategoryProducts().
import { products, type Product } from "./products";

export type ShopCategory = {
  slug: string;
  name: string;
  /** Short label for menus. */
  short: string;
  /** SEO topic; seo() appends " | Oxford Research Peptides" and caps the title at 60 characters. */
  seoTitle: string;
  metaDescription: string;
  /** One line for the category cards on /shop. */
  blurb: string;
  intro: string;
  products: readonly string[];
};

export const EXCLUDED_FROM_CATEGORIES = /retatrutide|tirzepatide|^tirz$|semaglutide|^tesamorelin-1$/i;

export const SHOP_CATEGORIES: readonly ShopCategory[] = [
  {
    slug: "growth-hormone-research",
    name: "Growth Hormone & Growth Factor Research",
    short: "Growth Hormone & Growth Factor",
    seoTitle: "Growth Hormone Research Peptides",
    metaDescription:
      "GHRH analogues, ghrelin receptor agonists, an hGH fragment, an IGF-1 analogue and an ActRIIB fusion protein. For in-vitro laboratory research use only.",
    blurb: "GHRH analogues, GHSR-1a agonists, IGF-1 and activin receptor ligands.",
    intro:
      "This category groups reference compounds used to study the growth hormone (GH) axis and related growth factor signalling in vitro. It includes GHRH analogues (sermorelin, CJC-1295 No DAC and tesamorelin), which bind the GHRH receptor, and ghrelin receptor (GHSR-1a) agonists (ipamorelin, GHRP-2 and GHRP-6). It also covers AOD-9604, a modified hGH 176–191 fragment, IGF-1 LR3, a long-chain IGF-1 receptor ligand analogue, and ACE-031, a soluble activin receptor type IIB fusion protein used in myostatin and activin pathway assays. Two GHRH analogue and GHSR agonist reference blends are listed as well. All are for in-vitro laboratory research use only.",
    products: ["ipamorelin", "ghrp-2", "ghrp-6", "sermorelin-acetate", "cjc-1295-no-dac", "tesamorelin", "aod-9604", "igf-lr3", "ace-031", "cjc-1295-ipamorelin", "tesamorelin-ipamorelin"],
  },
  {
    slug: "amylin-receptor-research",
    name: "Amylin Receptor Research",
    short: "Amylin Receptor",
    seoTitle: "Amylin Receptor Research Peptides",
    metaDescription:
      "Cagrilintide and eloralintide: long-acting amylin analogues for AMY and calcitonin receptor assays. For in-vitro laboratory research use only.",
    blurb: "Long-acting amylin analogues for AMY and calcitonin receptor assays.",
    intro:
      "Amylin receptors are heterodimers of the calcitonin receptor (CTR) with a receptor activity-modifying protein (RAMP1, RAMP2 or RAMP3). This category lists two long-acting amylin analogues, cagrilintide and eloralintide, used as reference ligands in receptor-binding, cAMP signalling and selectivity assays across the AMY and calcitonin receptor subtypes. Both are supplied as lyophilised peptides with batch documentation for comparative pharmacology work in cell-based and biochemical systems. These compounds are for in-vitro laboratory research use only and are not for human or veterinary use.",
    products: ["cagrilintide", "eloralintide"],
  },
  {
    slug: "melanocortin-receptor-research",
    name: "Melanocortin Receptor Research",
    short: "Melanocortin Receptor",
    seoTitle: "Melanocortin Research Peptides UK",
    metaDescription:
      "Melanocortin receptor ligands (Melanotan 1, Melanotan 2, PT-141, KPV) for MC1R–MC5R binding and cAMP assays. In-vitro laboratory research use only.",
    blurb: "α-MSH analogues and fragments for MC1R–MC5R binding assays.",
    intro:
      "The melanocortin system comprises five G-protein-coupled receptors (MC1R to MC5R) that bind peptides derived from pro-opiomelanocortin. This category groups synthetic melanocortin ligands used in receptor-binding and second-messenger assays: Melanotan 1, a linear α-MSH analogue, Melanotan 2 and PT-141, both cyclic analogues, and KPV, the C-terminal tripeptide of α-MSH (residues 11–13). Researchers use them to compare receptor subtype selectivity, cAMP response and structure–activity relationships. All products are lyophilised and supplied for in-vitro laboratory research use only.",
    products: ["melanotan-1", "melanotan-2", "pt-141", "kpv"],
  },
  {
    slug: "copper-peptides-bioregulators",
    name: "Copper Peptides & Bioregulators",
    short: "Copper Peptides & Bioregulators",
    seoTitle: "Copper Peptides & Bioregulators",
    metaDescription:
      "GHK-Cu and AHK-Cu copper peptides plus short peptide bioregulators (Pinealon, Cartalax, Ovagen, Testagen). For in-vitro laboratory research use only.",
    blurb: "Copper(II) tripeptide complexes and short peptide bioregulators.",
    intro:
      "This category brings together two families of short peptides studied in vitro. The copper-binding peptides GHK-Cu and AHK-Cu are tripeptide–copper(II) complexes used in metal-coordination, gene-expression and cell-culture assays. The short peptide bioregulators Pinealon, Cartalax, Ovagen and Testagen are synthetic tri- and tetrapeptides, used in studies of peptide–DNA interaction and tissue-specific gene expression in cell models. Every product is supplied as a lyophilised powder with batch documentation. All are strictly for in-vitro laboratory research use only and are not for human or veterinary use.",
    products: ["ghk-cu", "ahk-cu", "pinealon", "cartalax", "ovagen", "testagen", "epitalon"],
  },
  {
    slug: "neuropeptide-research",
    name: "Neuropeptide Research",
    short: "Neuropeptide",
    seoTitle: "Neuropeptide Research Peptides UK",
    metaDescription:
      "Selank, Semax, DSIP, Pinealon, VIP, oxytocin, kisspeptin-10, gonadorelin and SNAP-8 for receptor assays. For in-vitro laboratory research use only.",
    blurb: "Neuronal and neuroendocrine signalling peptides and receptor ligands.",
    intro:
      "Neuropeptides are signalling peptides released by neurons and neuroendocrine cells. This category groups reference compounds used in receptor and signalling studies of that system: Selank and Semax (synthetic tuftsin and ACTH(4–10) analogues), the nonapeptide DSIP, Pinealon, VIP (a VPAC1/VPAC2 receptor ligand), oxytocin acetate (an OXTR ligand), kisspeptin-10 (a KISS1R ligand) and gonadorelin (a GnRH receptor ligand). SNAP-8, an acetylated octapeptide modelled on the N-terminus of SNAP-25, is included for SNARE-complex assays. All are supplied as lyophilised powders for in-vitro laboratory research use only.",
    products: ["selank", "semax", "dsip", "pinealon", "vip", "oxytocin-acetate", "kisspeptin-10", "gonadorelin", "snap-8"],
  },
  {
    slug: "mitochondrial-research",
    name: "Mitochondrial & Redox Research",
    short: "Mitochondrial & Redox",
    seoTitle: "Mitochondrial Research Compounds",
    metaDescription:
      "MOTS-c, SS-31, NAD+, 5-Amino-1MQ and glutathione for in-vitro mitochondrial, cofactor and redox assays. For laboratory research use only.",
    blurb: "Mitochondrial peptides, NAD+ pathway compounds and redox reagents.",
    intro:
      "This category lists compounds used to study mitochondrial function and cellular redox chemistry in vitro. MOTS-c is a 16-residue peptide encoded in the mitochondrial 12S rRNA gene, and SS-31 (elamipretide) is a cell-permeable tetrapeptide that associates with cardiolipin in the inner mitochondrial membrane. NAD+ is the oxidised form of the nicotinamide adenine dinucleotide cofactor, 5-Amino-1MQ is a small-molecule NNMT inhibitor used in NAD+ salvage pathway assays, and glutathione is the γ-Glu-Cys-Gly tripeptide central to thiol redox measurements. All are for in-vitro laboratory research use only.",
    products: ["mots-c", "ss-31", "nad", "5-amino-1mq", "glutathione", "humanin"],
  },
  {
    slug: "thymosins-peptide-fragments",
    name: "Thymosins & Peptide Fragments",
    short: "Thymosins & Peptide Fragments",
    seoTitle: "Thymosins & Peptide Fragments UK",
    metaDescription:
      "Thymosin alpha-1, TB-500, BPC-157, ARA-290, LL-37 and KPV: defined protein fragments for binding assays. For in-vitro laboratory research use only.",
    blurb: "Defined fragments of thymosins and other endogenous proteins.",
    intro:
      "Many research peptides are defined fragments of larger endogenous proteins. This category groups those reference fragments: thymosin alpha-1 (the N-terminal 28 residues of prothymosin α), TB-500 (a synthetic sequence from the actin-binding region of thymosin β4), BPC-157 (a 15-residue partial sequence of a gastric protein), ARA-290 (an 11-residue peptide modelled on helix B of erythropoietin), LL-37 (the C-terminal cathelicidin peptide of hCAP18) and KPV (α-MSH 11–13). They are used in receptor-binding, actin-polymerisation, membrane-interaction and cell-signalling assays. All are for in-vitro laboratory research use only.",
    products: ["thymosin-alpha-1", "tb-500", "bpc-157", "ara-290", "ll-37", "kpv"],
  },
  {
    slug: "research-blends",
    name: "Research Blends",
    short: "Research Blends",
    seoTitle: "Research Peptide Blends UK",
    metaDescription:
      "Reference blends: BPC-157 / TB-500, CJC-1295 / Ipamorelin, Tesamorelin / Ipamorelin, GLOW and KLOW. For in-vitro laboratory research use only.",
    blurb: "Two or more reference peptides combined in one lyophilised vial.",
    intro:
      "Research blends combine two or more reference peptides in a single lyophilised vial. This category lists the current blends: BPC-157 / TB-500 (two protein-fragment peptides), CJC-1295 / Ipamorelin and Tesamorelin / Ipamorelin (GHRH analogue plus GHSR-1a agonist pairs), GLOW (GHK-Cu, BPC-157 and TB-500) and KLOW (KPV, LL-37, GHK-Cu and TB-500). Blends let laboratories run multi-compound in-vitro comparisons from one consistently prepared batch. Each component also has its own single-compound product page. All blends are for in-vitro laboratory research use only.",
    products: ["bpc-tb500", "cjc-1295-ipamorelin", "tesamorelin-ipamorelin", "glow", "klow"],
  },
  {
    slug: "reconstitution-diluents",
    name: "Reconstitution Diluents",
    short: "Reconstitution Diluents",
    seoTitle: "Peptide Reconstitution Diluents",
    metaDescription:
      "Bacteriostatic water (0.9% benzyl alcohol) and 0.6% acetic acid water for reconstituting lyophilised peptides. For in-vitro laboratory research use only.",
    blurb: "Bacteriostatic water and acetic acid water for laboratory reconstitution.",
    intro:
      "Lyophilised peptides must be dissolved in a suitable diluent before in-vitro work. This category lists the two laboratory diluents we supply: bacteriostatic water (sterile water containing 0.9% benzyl alcohol as a preservative, suited to repeated withdrawals from a laboratory vial) and acetic acid water (a 0.6% acetic acid solution, used for peptides that dissolve poorly at neutral pH). Choose the diluent according to the peptide's solubility and your assay protocol. Both are supplied for laboratory reconstitution and in-vitro research use only, and are not for human or veterinary use.",
    products: ["bacteriostatic-water", "acetic-acid-water"],
  },
];

export const shopCategoryPath = (slug: string) => `/shop/${slug}`;

export const shopCategoryPaths = SHOP_CATEGORIES.map((c) => shopCategoryPath(c.slug));

export const getShopCategory = (slug: string) => SHOP_CATEGORIES.find((c) => c.slug === slug);

/** Products for a category, in the order listed, skipping anything frozen, excluded or missing. */
export function getCategoryProducts(c: ShopCategory): Product[] {
  return c.products
    .filter((slug) => !EXCLUDED_FROM_CATEGORIES.test(slug))
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is Product => Boolean(p));
}

/** Menu links (header dropdown, mobile menu, footer). */
export const shopCategoryLinks = SHOP_CATEGORIES.map((c) => ({ to: shopCategoryPath(c.slug), label: c.short }));
