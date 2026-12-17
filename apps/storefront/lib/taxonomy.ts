/**
 * Educational taxonomy — the single source of truth for every knowledge surface
 * on the site (Research Hub categories, guide types, compound families,
 * mechanism groups, research areas, glossary terms).
 *
 * Every component and route in Release 1.2 consumes this file rather than
 * hardcoding categories. Future releases add STRUCTURED DATA here — they do
 * not modify layouts.
 *
 * Intentionally free of long-form content. Descriptions are one line each.
 */
import type { LucideIcon } from "lucide-react";
import { isUnpublishedComparisonSlug, isUnpublishedGuideSlug } from "@/lib/retired-research";
import {
  BookOpen,
  FlaskConical,
  Microscope,
  ClipboardList,
  Library,
  GitCompare,
  HelpCircle,
  BookMarked,
  Atom,
  Dna,
  Beaker,
  TestTube,
  Thermometer,
  MoreHorizontal,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Research categories — top-level information architecture for the Hub.
// ---------------------------------------------------------------------------

export type ResearchCategoryId =
  | "guides"
  | "compounds"
  | "mechanisms"
  | "methodology"
  | "literature"
  | "comparisons"
  | "faqs"
  | "glossary";

export interface ResearchCategory {
  id: ResearchCategoryId;
  /** Absolute URL for the category landing page. */
  path: string;
  label: string;
  /** Short label used in chips/breadcrumbs. */
  short: string;
  eyebrow: string;
  /** One-line intro. Kept short by design. */
  description: string;
  /** One-line statement of what this category exists to do. */
  purpose: string;
  icon: LucideIcon;
  related: ResearchCategoryId[];
  /**
   * `false` means the category is a scaffolded placeholder with no populated
   * entries yet. Landing pages emit `noindex` when `populated` is `false`.
   */
  populated: boolean;
}

export const researchCategories: readonly ResearchCategory[] = [
  {
    id: "guides",
    path: "/research-hub/guides",
    label: "Research Guides",
    short: "Guides",
    eyebrow: "RESEARCH GUIDES",
    description:
      "Structured, evidence-based guides for researchers working with peptide reference standards in vitro.",
    purpose:
      "Serve as the primary long-form reference material on the site — one guide, one topic, one clear reading pathway.",
    icon: BookOpen,
    related: ["compounds", "mechanisms", "methodology"],
    populated: true,
  },
  {
    id: "compounds",
    path: "/compounds",
    label: "Compound Reference",
    short: "Compounds",
    eyebrow: "COMPOUND REFERENCE",
    description:
      "Structured monographs covering identity, receptor targets, mechanisms and laboratory notes for each research peptide.",
    purpose:
      "Provide a canonical scientific reference page per compound that guides, methodology articles and comparisons can link into.",
    icon: FlaskConical,
    related: ["mechanisms", "guides", "comparisons"],
    populated: true,
  },
  {
    id: "mechanisms",
    path: "/research-hub/mechanisms",
    label: "Mechanisms of Action",
    short: "Mechanisms",
    eyebrow: "MECHANISMS OF ACTION",
    description:
      "Receptor-level and signalling-level explanations of how classes of research peptides act in vitro.",
    purpose:
      "Group compounds by shared mechanism so researchers can move from a receptor pathway to the relevant compounds and guides.",
    icon: Atom,
    related: ["compounds", "guides", "literature"],
    populated: false,
  },
  {
    id: "methodology",
    path: "/research-hub/methodology",
    label: "Laboratory Methodology",
    short: "Methodology",
    eyebrow: "LABORATORY METHODOLOGY",
    description:
      "Handling, reconstitution, storage, HPLC purity and mass spectrometry procedures for peptide reference material.",
    purpose:
      "Document laboratory procedures once, then link them from every compound and guide that depends on them.",
    icon: Microscope,
    related: ["guides", "compounds", "literature"],
    populated: false,
  },
  {
    id: "literature",
    path: "/research-hub/literature",
    label: "Scientific Literature",
    short: "Literature",
    eyebrow: "SCIENTIFIC LITERATURE",
    description:
      "Curated references, citations and third-party publications underlying our guides and compound monographs.",
    purpose:
      "Give every scientific claim on the site a traceable citation and give researchers a single reading list per topic.",
    icon: Library,
    related: ["mechanisms", "compounds", "guides"],
    populated: true,
  },
  {
    id: "comparisons",
    path: "/research-hub/comparisons",
    label: "Comparisons",
    short: "Comparisons",
    eyebrow: "COMPARISONS",
    description:
      "Side-by-side comparisons of compounds, receptor selectivity profiles and handling considerations.",
    purpose:
      "Answer the questions researchers most often ask — \"which peptide differs from which\" — with structured, cite-able tables.",
    icon: GitCompare,
    related: ["compounds", "mechanisms", "guides"],
    populated: true,
  },
  {
    id: "faqs",
    path: "/research-hub/faqs",

    label: "FAQs",
    short: "FAQs",
    eyebrow: "FAQS",
    description:
      "Answers to common operational, quality and compliance questions about our reference material.",
    purpose:
      "Consolidate the questions we already answer over email into one indexable, structured resource.",
    icon: HelpCircle,
    related: ["methodology", "compounds"],
    populated: true,
  },
  {
    id: "glossary",
    path: "/research-hub/glossary",
    label: "Glossary",
    short: "Glossary",
    eyebrow: "GLOSSARY",
    description:
      "Definitions of the scientific terminology used across the Research Hub and compound monographs.",
    purpose:
      "Give every piece of jargon on the site a single canonical definition that guides can hyperlink to.",
    icon: BookMarked,
    related: ["compounds", "mechanisms", "methodology"],
    populated: true,
  },
];

// ---------------------------------------------------------------------------
// Guide types — the sub-classification of an individual /guides/$slug page.
// ---------------------------------------------------------------------------

export type GuideTypeId =
  | "primer"
  | "handling"
  | "mechanism-note"
  | "structural-note"
  | "comparison"
  | "methodology";

export interface GuideType {
  id: GuideTypeId;
  label: string;
  description: string;
}

export const guideTypes: readonly GuideType[] = [
  { id: "primer", label: "Primer", description: "Introductory reference to a topic or compound class." },
  { id: "handling", label: "Handling Guide", description: "Laboratory handling, storage and reconstitution." },
  { id: "mechanism-note", label: "Mechanism Note", description: "Receptor-level explanation of a compound or family." },
  { id: "structural-note", label: "Structural Note", description: "Sequence, modifications and physicochemical properties." },
  { id: "comparison", label: "Comparison", description: "Side-by-side analysis of two or more compounds." },
  { id: "methodology", label: "Methodology", description: "Analytical or preparative laboratory procedure." },
];

// ---------------------------------------------------------------------------
// Compound families — top-level grouping for the Compound Reference.
// ---------------------------------------------------------------------------

export type CompoundFamilyId =
  | "incretin-mimetics"
  | "growth-hormone-secretagogues"
  | "melanocortin-ligands"
  | "tissue-repair"
  | "copper-peptides"
  | "cyclic-peptides"
  | "reference-standards";

export interface CompoundFamily {
  id: CompoundFamilyId;
  label: string;
  description: string;
  mechanismIds: MechanismGroupId[];
}

export const compoundFamilies: readonly CompoundFamily[] = [
  { id: "incretin-mimetics", label: "Incretin Mimetics", description: "GLP-1, GIP and dual/triple receptor agonists.", mechanismIds: ["glp1r", "gipr", "gcgr"] },
  { id: "growth-hormone-secretagogues", label: "Growth Hormone Secretagogues", description: "GHSR ligands and related secretagogues.", mechanismIds: ["ghsr"] },
  { id: "melanocortin-ligands", label: "Melanocortin Ligands", description: "Ligands acting at MC receptors.", mechanismIds: ["mcr"] },
  { id: "tissue-repair", label: "Tissue Repair Peptides", description: "Peptides studied in in-vitro tissue and matrix models.", mechanismIds: ["growth-factors"] },
  { id: "copper-peptides", label: "Copper Peptides", description: "Copper-binding peptides such as GHK-Cu.", mechanismIds: ["copper-binding"] },
  { id: "cyclic-peptides", label: "Cyclic Peptides", description: "Cyclised sequences with constrained conformation.", mechanismIds: [] },
  { id: "reference-standards", label: "Reference Standards", description: "Peptides synthesised for analytical reference use.", mechanismIds: [] },
];

// ---------------------------------------------------------------------------
// Mechanism groups — receptor / pathway classification.
// ---------------------------------------------------------------------------

export type MechanismGroupId =
  | "glp1r"
  | "gipr"
  | "gcgr"
  | "ghsr"
  | "mcr"
  | "growth-factors"
  | "copper-binding";

export interface MechanismGroup {
  id: MechanismGroupId;
  label: string;
  description: string;
}

export const mechanismGroups: readonly MechanismGroup[] = [
  { id: "glp1r", label: "GLP-1 Receptor", description: "Glucagon-like peptide-1 receptor ligands." },
  { id: "gipr", label: "GIP Receptor", description: "Glucose-dependent insulinotropic polypeptide receptor ligands." },
  { id: "gcgr", label: "Glucagon Receptor", description: "Glucagon receptor ligands." },
  { id: "ghsr", label: "GHS Receptor", description: "Growth hormone secretagogue receptor ligands." },
  { id: "mcr", label: "Melanocortin Receptors", description: "MC1R–MC5R ligands." },
  { id: "growth-factors", label: "Growth Factor Pathways", description: "Peptides studied in growth-factor and tissue-repair signalling." },
  { id: "copper-binding", label: "Copper-Binding Peptides", description: "Peptides forming coordination complexes with Cu²⁺." },
];

// ---------------------------------------------------------------------------
// Research areas — the horizontal, cross-family classification used on
// homepage tiles and future guide filtering.
// ---------------------------------------------------------------------------

export type ResearchAreaId =
  | "peptide-chemistry"
  | "receptor-studies"
  | "assay-development"
  | "stability-research"
  | "specialty-compounds";

export interface ResearchArea {
  id: ResearchAreaId;
  label: string;
  description: string;
  icon: LucideIcon;
  examples: readonly string[];
}

export const researchAreas: readonly ResearchArea[] = [
  { id: "peptide-chemistry", label: "Peptide Chemistry", description: "Synthesis, modification and reference standards.", icon: Dna, examples: ["Synthetic peptides", "Modified analogues", "Reference standards"] },
  { id: "receptor-studies", label: "Receptor Studies", description: "Ligand-receptor pharmacology in vitro.", icon: Beaker, examples: ["GLP-1 ligands", "GHSR ligands", "Melanocortin ligands"] },
  { id: "assay-development", label: "Assay Development", description: "Analytical reference material for method development.", icon: TestTube, examples: ["HPLC standards", "MS reference", "Calibration peptides"] },
  { id: "stability-research", label: "Stability Research", description: "Lyophilised, reconstituted and long-term storage studies.", icon: Thermometer, examples: ["Lyophilised powders", "Reconstitution studies", "Long-term storage"] },
  { id: "specialty-compounds", label: "Specialty Compounds", description: "Cyclic, copper-binding and custom syntheses.", icon: MoreHorizontal, examples: ["Copper peptides", "Cyclic peptides", "Custom syntheses"] },
];

// ---------------------------------------------------------------------------
// Guide + Compound entry SHAPES.
//
// Future releases populate these arrays. Release 1.2 ships empty datasets so
// every listing surface reads "Coming soon" from the same source of truth.
// ---------------------------------------------------------------------------

export interface Guide {
  slug: string;
  title: string;
  categoryId: ResearchCategoryId;
  typeId?: GuideTypeId;
  compoundSlugs?: readonly string[];
  mechanismIds?: readonly MechanismGroupId[];
  methodologySlugs?: readonly string[];
  areaIds?: readonly ResearchAreaId[];
  summary?: string;
  readingMinutes?: number;
  updated?: string;
  author?: string;
  reviewer?: string;
  populated: boolean;
}

const allGuides: readonly Guide[] = [
  {
    slug: "what-is-retatrutide",
    title: "What is Retatrutide?",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["retatrutide"],
    mechanismIds: ["glp1r", "gipr", "gcgr"],
    areaIds: ["receptor-studies"],
    summary:
      "Introductory reference on Retatrutide (LY3437943) — a triple-agonist investigational peptide referenced in incretin pharmacology literature.",
    readingMinutes: 6,
    updated: "2026-07-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "retatrutide-mechanism-of-action",
    title: "Retatrutide Mechanism of Action",
    categoryId: "guides",
    typeId: "mechanism-note",
    compoundSlugs: ["retatrutide"],
    mechanismIds: ["glp1r", "gipr", "gcgr"],
    summary:
      "Receptor-level explanation of Retatrutide's activity at GLP-1R, GIPR and GCGR as reported in the published preclinical and clinical literature.",
    readingMinutes: 8,
    updated: "2026-07-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "glp-1-receptor-explained",
    title: "GLP-1 Receptor Explained",
    categoryId: "guides",
    typeId: "mechanism-note",
    mechanismIds: ["glp1r"],
    compoundSlugs: ["retatrutide"],
    summary:
      "Overview of the GLP-1 receptor: a Class B G-protein-coupled receptor central to incretin pharmacology and to a growing family of research peptides.",
    readingMinutes: 7,
    updated: "2026-07-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "gip-receptor-explained",
    title: "GIP Receptor Explained",
    categoryId: "guides",
    typeId: "mechanism-note",
    mechanismIds: ["gipr"],
    compoundSlugs: ["retatrutide"],
    summary:
      "Overview of the GIP receptor: a class B G-protein-coupled receptor engaged by dual and triple incretin-agonist research peptides.",
    readingMinutes: 6,
    updated: "2026-07-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "glucagon-receptor-explained",
    title: "Glucagon Receptor Explained",
    categoryId: "guides",
    typeId: "mechanism-note",
    mechanismIds: ["gcgr"],
    compoundSlugs: ["retatrutide"],
    summary:
      "Overview of the glucagon receptor (GCGR): classification, hepatic signalling and its role as the third receptor in triple-agonist research peptides.",
    readingMinutes: 6,
    updated: "2026-07-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "triple-agonists-explained",
    title: "Triple Agonists Explained",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["retatrutide"],
    mechanismIds: ["glp1r", "gipr", "gcgr"],
    summary:
      "Educational overview of triple GLP-1 / GIP / glucagon receptor agonists — pharmacological rationale, structural strategy and comparison to single- and dual-agonist analogues.",
    readingMinutes: 7,
    updated: "2026-07-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "laboratory-reconstitution-guide",
    title: "Laboratory Reconstitution Guide",
    categoryId: "guides",
    typeId: "handling",
    methodologySlugs: ["reconstitution"],
    summary:
      "Practical, aseptic procedure for reconstituting lyophilised peptide reference material — diluent selection, concentration calculation and post-reconstitution storage.",
    readingMinutes: 6,
    updated: "2026-07-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "laboratory-storage-guide",
    title: "Laboratory Storage and Handling of Peptides",
    categoryId: "guides",
    typeId: "handling",
    methodologySlugs: ["storage"],
    summary:
      "General laboratory storage procedure for lyophilised and reconstituted peptide reference standards — temperature, humidity, light, container and freeze-thaw management.",
    readingMinutes: 6,
    updated: "2026-12-03",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "how-to-read-a-coa",
    title: "How to read a certificate of analysis",
    categoryId: "guides",
    typeId: "methodology",
    summary:
      "What a peptide certificate of analysis contains, how to read purity and identity fields, and how to verify a report. Research-use-only reference.",
    readingMinutes: 5,
    updated: "2026-12-03",
    populated: true,
  },
  {
    slug: "peptide-purity-testing-explained",
    title: "Peptide purity testing explained",
    categoryId: "guides",
    typeId: "methodology",
    summary:
      "What HPLC area-percent purity, mass-spectrometry identity and net peptide content mean, and what a purity figure does not tell you. Research use only.",
    readingMinutes: 5,
    updated: "2026-12-03",
    populated: true,
  },
  {
    slug: "bacteriostatic-water-vs-sterile-water-reconstitution",
    title: "Bacteriostatic Water vs Sterile Water for Laboratory Reconstitution",
    categoryId: "guides",
    typeId: "handling",
    methodologySlugs: ["reconstitution"],
    summary:
      "How bacteriostatic water (0.9% benzyl alcohol) and sterile water differ as diluents for lyophilised peptide reference material. Laboratory use only.",
    readingMinutes: 5,
    updated: "2026-12-04",
    populated: true,
  },
  {
    slug: "what-is-hplc-purity-analysis",
    title: "What Is HPLC Purity Analysis?",
    categoryId: "guides",
    typeId: "methodology",
    summary:
      "How reversed-phase HPLC separates a peptide sample, how area-percent purity is calculated from a chromatogram, and what the number does not show.",
    readingMinutes: 5,
    updated: "2026-12-04",
    populated: true,
  },
  {
    slug: "mass-spectrometry-peptide-identity",
    title: "Mass Spectrometry for Peptide Identity: ESI, MALDI and LC-MS",
    categoryId: "guides",
    typeId: "methodology",
    summary:
      "How ESI, MALDI and LC-MS measure peptide mass, how to read charge states and mass error, and what a mass match does and does not show.",
    readingMinutes: 5,
    updated: "2026-12-04",
    populated: true,
  },
  {
    slug: "how-batch-testing-works-batch-numbers-and-coas",
    title: "How Batch Testing Works: Batch Numbers and Certificates of Analysis",
    categoryId: "guides",
    typeId: "methodology",
    summary:
      "What a batch or lot number means, how batch testing and release documents work in general, and what a certificate of analysis should contain.",
    readingMinutes: 5,
    updated: "2026-12-04",
    populated: true,
  },
  {
    slug: "what-is-a-peptide",
    title: "What is a peptide?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "A plain-English research reference on peptides, amino acids and peptide bonds, with sources. For laboratory education only.",
    readingMinutes: 4,
    updated: "2026-12-03",
    populated: true,
  },
  {
    slug: "how-this-site-cites-sources",
    title: "How this site cites sources",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "How to follow the citations on Oxford Research Peptides research pages, what a DOI and PMID are, and how to report a wrong source.",
    readingMinutes: 3,
    updated: "2026-12-03",
    populated: true,
  },
  {
    slug: "what-is-ghk-cu",
    title: "What is GHK-Cu?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "GHK-Cu, the copper(II) complex of glycyl-L-histidyl-L-lysine, is a research primer for in-vitro copper-binding and fibroblast assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-04",
    populated: true,
  },
  {
    slug: "what-is-tb-500",
    title: "What is TB-500?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "TB-500 is a catalogue name for a synthetic thymosin beta-4 fragment used in laboratory actin-binding and cell-culture assays. Research-use-only primer.",
    readingMinutes: 5,
    updated: "2026-12-04",
    populated: true,
  },
  {
    slug: "what-is-mots-c",
    title: "What is MOTS-c?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "MOTS-c is a 16-amino-acid mitochondrial-derived peptide studied in in-vitro AMPK signalling and nuclear gene-expression assays. Research-use-only primer.",
    readingMinutes: 4,
    updated: "2026-12-04",
    populated: true,
  },
  {
    slug: "research-peptides-uk",
    title: "How to evaluate documentation from a UK research peptide supplier",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "What research peptides are, how to read a UK supplier's HPLC, mass spectrometry and certificate of analysis documentation, and how that differs from placing an order. For in-vitro laboratory research only.",
    readingMinutes: 7,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-bpc-157",
    title: "What is BPC-157?",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["bpc-157"],
    summary:
      "A plain-English research primer on BPC-157: sequence, origin, what the laboratory literature reports, evidence limits and handling. Laboratory research use only.",
    readingMinutes: 5,
    updated: "2026-12-04",
    populated: true,
  },
  {
    slug: "acetic-acid-water-peptide-reconstitution",
    title: "Acetic Acid Water for Reconstituting Lyophilised Research Peptides",
    categoryId: "guides",
    typeId: "handling",
    methodologySlugs: ["reconstitution"],
    summary:
      "What acetic acid water is, how it differs from bacteriostatic water, and when a slightly acidic diluent is used for reconstituting lyophilised research peptides. Laboratory use only.",
    readingMinutes: 5,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "handling-lyophilised-peptide-vials",
    title: "Handling a Lyophilised Peptide Vial in the Laboratory",
    categoryId: "guides",
    typeId: "handling",
    methodologySlugs: ["storage"],
    summary:
      "How to handle a lyophilised peptide vial in the laboratory: storage temperature, receipt, opening and reconstitution. Research use only.",
    readingMinutes: 5,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "retatrutide-research-applications",
    title: "Retatrutide Research Applications",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["retatrutide"],
    mechanismIds: ["glp1r", "gipr", "gcgr"],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    summary:
      "Educational review of in-vitro and translational research applications for Retatrutide (LY3437943) as a reference standard.",
    readingMinutes: 7,
    updated: "2026-07-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "retatrutide-faq",
    title: "Retatrutide FAQ",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["retatrutide"],
    mechanismIds: ["glp1r", "gipr", "gcgr"],
    summary:
      "Comprehensive frequently asked questions about Retatrutide (LY3437943): identity, pharmacology, storage, applications and regulatory status.",
    readingMinutes: 6,
    updated: "2026-07-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "bpc-157-mechanism-of-action",
    title: "BPC-157 Mechanism of Action",
    categoryId: "guides",
    typeId: "mechanism-note",
    compoundSlugs: ["bpc-157"],
    mechanismIds: ["growth-factors"],
    areaIds: ["peptide-chemistry"],
    summary:
      "Scientifically honest overview of BPC-157's reported mechanistic activity — nitric-oxide modulation, VEGFR2 up-regulation, FAK-paxillin signalling and the cytoprotection framework — with explicit note of what remains unresolved.",
    readingMinutes: 7,
    updated: "2026-08-05",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "bpc-157-faq",
    title: "BPC-157 FAQ",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["bpc-157"],
    mechanismIds: ["growth-factors"],
    summary:
      "Comprehensive research-focused FAQ on BPC-157 — identity, mechanism, laboratory handling, stability, evidence base, regulatory status and common misconceptions.",
    readingMinutes: 6,
    updated: "2026-08-05",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },

  // ---- Authority Sprint 2B — Semaglutide cluster (Wave 1) ----
  {
    slug: "what-is-semaglutide",
    title: "What is Semaglutide?",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    areaIds: ["receptor-studies"],
    summary:
      "Beginner-friendly research-focused introduction to Semaglutide — a long-acting GLP-1 receptor agonist derived from native GLP-1(7-37).",
    readingMinutes: 6,
    updated: "2026-09-02",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "semaglutide-mechanism-of-action",
    title: "Semaglutide Mechanism of Action",
    categoryId: "guides",
    typeId: "mechanism-note",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    summary:
      "Receptor-level explanation of Semaglutide's activity at GLP-1R — Gαs / cAMP / PKA / EPAC2 signalling, β-arrestin recruitment, insulinotropic and glucagonostatic effects, gastric emptying and central appetite modulation.",
    readingMinutes: 8,
    updated: "2026-09-02",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "semaglutide-faq",
    title: "Semaglutide FAQ",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    summary:
      "Comprehensive research-focused FAQ on Semaglutide — identity, receptor pharmacology, structural modifications, pharmacokinetics, laboratory handling, evidence base and regulatory status.",
    readingMinutes: 7,
    updated: "2026-09-02",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },

  // ---- Authority Sprint 2C — Semaglutide depth guides ----
  {
    slug: "semaglutide-pharmacokinetics",
    title: "Semaglutide Pharmacokinetics",
    categoryId: "guides",
    typeId: "mechanism-note",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    areaIds: ["peptide-chemistry"],
    summary:
      "Reported pharmacokinetics of Semaglutide — half-life, albumin binding, C18 di-acid acylation, absorption for subcutaneous vs oral formulations, distribution, steady state and research limitations.",
    readingMinutes: 8,
    updated: "2026-10-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "semaglutide-research-applications",
    title: "Semaglutide Research Applications",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    areaIds: ["receptor-studies"],
    summary:
      "Overview of published Semaglutide research contexts — metabolic, cardiovascular, renal, neuroinflammation/CNS and NAFLD/MASH — with a clear preclinical vs human evidence split.",
    readingMinutes: 9,
    updated: "2026-10-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "albumin-binding-half-life-extension",
    title: "Albumin Binding and Half-Life Extension",
    categoryId: "guides",
    typeId: "mechanism-note",
    compoundSlugs: ["semaglutide", "retatrutide"],
    mechanismIds: ["glp1r"],
    summary:
      "Reusable mechanism guide explaining how fatty-acid acylation supports reversible non-covalent binding to serum albumin, and how that extends the plasma half-life of GLP-1 peptides.",
    readingMinutes: 7,
    updated: "2026-10-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "incretin-effect-explained",
    title: "Incretin Effect Explained",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["semaglutide", "retatrutide"],
    mechanismIds: ["glp1r", "gipr"],
    summary:
      "Foundation guide to the incretin effect — how GLP-1 and GIP amplify glucose-dependent insulin secretion, the physiology of gut L- and K-cells, and how incretin biology underpins GLP-1 receptor agonist research.",
    readingMinutes: 7,
    updated: "2026-10-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },

  // ---- Authority Sprint 3B — Tirzepatide cluster ----
  {
    slug: "what-is-tirzepatide",
    title: "What is Tirzepatide?",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["tirzepatide"],
    mechanismIds: ["glp1r", "gipr"],
    areaIds: ["receptor-studies"],
    summary:
      "Beginner-friendly research-focused introduction to Tirzepatide — a dual GIP / GLP-1 receptor agonist positioned between Semaglutide and Retatrutide in incretin pharmacology.",
    readingMinutes: 6,
    updated: "2026-11-05",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "tirzepatide-mechanism-of-action",
    title: "Tirzepatide Mechanism of Action",
    categoryId: "guides",
    typeId: "mechanism-note",
    compoundSlugs: ["tirzepatide"],
    mechanismIds: ["glp1r", "gipr"],
    summary:
      "Receptor-level explanation of Tirzepatide as a dual GIP / GLP-1 receptor agonist — dual cAMP / PKA signalling, biased β-arrestin engagement at GLP-1R, GIP-adipocyte biology and integrated satiety signalling.",
    readingMinutes: 8,
    updated: "2026-11-05",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "tirzepatide-faq",
    title: "Tirzepatide FAQ",
    categoryId: "guides",
    typeId: "primer",
    compoundSlugs: ["tirzepatide"],
    mechanismIds: ["glp1r", "gipr"],
    summary:
      "Comprehensive research-focused FAQ on Tirzepatide — identity, dual-receptor pharmacology, structural modifications, pharmacokinetics, laboratory handling, evidence base and regulatory status.",
    readingMinutes: 7,
    updated: "2026-11-05",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "what-is-tesamorelin",
    title: "What is Tesamorelin?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "Tesamorelin is a 44-amino-acid synthetic GHRH analogue with an N-terminal hexenoyl group, used in GHRH-receptor assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-ipamorelin",
    title: "What is Ipamorelin?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "Ipamorelin is a synthetic pentapeptide ghrelin-receptor agonist studied in pituitary-cell growth hormone release assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-cjc-1295",
    title: "What is CJC-1295?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "CJC-1295 No DAC is a modified GRF(1-29) GHRH analogue used in GHRH-receptor and pituitary-cell assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-ghrp-2",
    title: "What is GHRP-2?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "GHRP-2 is a synthetic hexapeptide ghrelin-receptor agonist studied in pituitary-cell and receptor assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-gonadorelin",
    title: "What is Gonadorelin?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "Gonadorelin is the synthetic decapeptide with the GnRH-I sequence, studied in GnRH-receptor binding and signalling assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-thymosin-alpha-1",
    title: "What is Thymosin Alpha-1?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "Thymosin alpha-1 is a 28-amino-acid N-acetylated peptide from prothymosin alpha, studied in dendritic-cell signalling assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-selank",
    title: "What is Selank?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "Selank is a synthetic heptapeptide analogue of tuftsin, studied in enzyme-inhibition and gene-expression assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-ss-31",
    title: "What is SS-31?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "SS-31 is a synthetic mitochondria-targeted tetrapeptide studied in cardiolipin-binding assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "glow-and-klow-blend-composition",
    title: "GLOW and KLOW Blend Composition",
    categoryId: "guides",
    typeId: "handling",
    summary:
      "Which peptides the GLOW and KLOW blends list, with literature on each component. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-semax",
    title: "What is Semax?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "Semax is a synthetic ACTH(4–10) analogue heptapeptide studied in enzyme-inhibition and metal-binding assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-kpv",
    title: "What is KPV?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "KPV is the C-terminal Lys-Pro-Val tripeptide of α-MSH, studied in cell-culture signalling assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
  {
    slug: "what-is-cagrilintide",
    title: "What is Cagrilintide?",
    categoryId: "guides",
    typeId: "primer",
    summary:
      "Cagrilintide is a lipidated, long-acting amylin analogue studied in amylin and calcitonin receptor assays. Research use only.",
    readingMinutes: 4,
    updated: "2026-12-05",
    populated: true,
  },
];

export const guides: readonly Guide[] = allGuides.filter((g) => !isUnpublishedGuideSlug(g.slug));

export interface CompoundEntry {
  slug: string;
  name: string;
  aliases?: readonly string[];
  familyId?: CompoundFamilyId;
  mechanismIds?: readonly MechanismGroupId[];
  areaIds?: readonly ResearchAreaId[];
  guideSlugs?: readonly string[];
  productSlug?: string;
  populated: boolean;
}

export const compoundEntries: readonly CompoundEntry[] = [
  {
    slug: "retatrutide",
    name: "Retatrutide",
    aliases: ["LY3437943"],
    familyId: "incretin-mimetics",
    mechanismIds: ["glp1r", "gipr", "gcgr"],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    populated: true,
  },
  {
    slug: "bpc-157",
    name: "BPC-157",
    aliases: ["Body Protection Compound 157", "PL 14736", "Pentadecapeptide BPC 157"],
    familyId: "tissue-repair",
    mechanismIds: ["growth-factors"],
    areaIds: ["peptide-chemistry", "stability-research"],
    guideSlugs: ["what-is-bpc-157", "bpc-157-mechanism-of-action", "bpc-157-faq", "research-peptides-uk"],
    productSlug: "bpc-157",
    populated: true,
  },
  {
    slug: "semaglutide",
    name: "Semaglutide",
    aliases: ["NN9535"],
    familyId: "incretin-mimetics",
    mechanismIds: ["glp1r"],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    guideSlugs: [
      "what-is-semaglutide",
      "semaglutide-mechanism-of-action",
      "semaglutide-faq",
      "semaglutide-pharmacokinetics",
      "semaglutide-research-applications",
      "albumin-binding-half-life-extension",
      "incretin-effect-explained",
      "glp-1-receptor-explained",
      "triple-agonists-explained",
    ],
    populated: true,
  },
  {
    slug: "tirzepatide",
    name: "Tirzepatide",
    aliases: ["LY3298176"],
    familyId: "incretin-mimetics",
    mechanismIds: ["glp1r", "gipr"],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    guideSlugs: [
      "what-is-tirzepatide",
      "tirzepatide-mechanism-of-action",
      "tirzepatide-faq",
      "glp-1-receptor-explained",
      "gip-receptor-explained",
      "triple-agonists-explained",
      "albumin-binding-half-life-extension",
      "incretin-effect-explained",
    ],
    populated: true,
  },
  {
    slug: "ghrp-2",
    name: "GHRP-2",
    aliases: ["Growth hormone-releasing peptide-2", "Pralmorelin", "KP-102"],
    familyId: "growth-hormone-secretagogues",
    mechanismIds: ["ghsr"],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    productSlug: "ghrp-2",
    populated: true,
  },
  {
    slug: "gonadorelin",
    name: "Gonadorelin",
    aliases: ["GnRH-I", "Gonadoliberin I", "LH-releasing factor", "Gonadotropin-releasing factor"],
    mechanismIds: [],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    productSlug: "gonadorelin",
    populated: true,
  },
  {
    slug: "eloralintide",
    name: "Eloralintide",
    aliases: ["LY3841136", "LY-3841136", "AMY-1176"],
    mechanismIds: [],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    productSlug: "eloralintide",
    populated: true,
  },
  {
    slug: "thymosin-alpha-1",
    name: "Thymosin Alpha-1",
    aliases: ["Thymosin alpha 1", "Thymalfasin", "Tα1"],
    mechanismIds: [],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    productSlug: "thymosin-alpha-1",
    populated: true,
  },
  {
    slug: "igf-lr3",
    name: "IGF-1 LR3",
    aliases: ["Long R3 IGF-I", "LR3-IGF-I", "Long [Arg3]-IGF-I"],
    mechanismIds: ["growth-factors"],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    productSlug: "igf-lr3",
    populated: true,
  },
  {
    slug: "vip",
    name: "VIP",
    aliases: ["Vasoactive intestinal peptide", "Vasoactive intestinal polypeptide"],
    mechanismIds: [],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    productSlug: "vip",
    populated: true,
  },
];

export interface GlossaryTerm {
  slug: string;
  term: string;
  short: string;
  relatedCompoundSlugs?: readonly string[];
  relatedMechanismIds?: readonly MechanismGroupId[];
  populated: boolean;
}

export const glossaryTerms: readonly GlossaryTerm[] = [
  {
    slug: "angiogenesis",
    term: "Angiogenesis",
    short:
      "Formation of new blood vessels from pre-existing vasculature, driven by endothelial proliferation and migration.",
    relatedCompoundSlugs: ["bpc-157"],
    populated: true,
  },
  {
    slug: "vegfr2",
    term: "VEGFR2",
    short:
      "Vascular endothelial growth factor receptor 2 — the principal endothelial receptor tyrosine kinase driving angiogenic signalling.",
    relatedCompoundSlugs: ["bpc-157"],
    populated: true,
  },
  {
    slug: "nitric-oxide",
    term: "Nitric Oxide",
    short:
      "Small gaseous signalling molecule (NO) produced by nitric-oxide synthases with vasodilatory, cytoprotective and cell-signalling roles.",
    relatedCompoundSlugs: ["bpc-157"],
    populated: true,
  },
  {
    slug: "cytoprotection",
    term: "Cytoprotection",
    short:
      "Research framework describing molecules that protect cells and tissues from injury independently of any specific receptor pathway.",
    relatedCompoundSlugs: ["bpc-157"],
    populated: true,
  },
  {
    slug: "pentadecapeptide",
    term: "Pentadecapeptide",
    short: "A peptide composed of fifteen amino-acid residues.",
    relatedCompoundSlugs: ["bpc-157"],
    populated: true,
  },
  {
    slug: "fibroblast",
    term: "Fibroblast",
    short:
      "Connective-tissue cell that synthesises extracellular matrix and collagen and coordinates directed migration during tissue repair.",
    relatedCompoundSlugs: ["bpc-157"],
    populated: true,
  },
  {
    slug: "fak-paxillin",
    term: "FAK-Paxillin",
    short:
      "Focal-adhesion signalling axis coupling integrin engagement to directed cell migration and tissue-repair phenotypes.",
    relatedCompoundSlugs: ["bpc-157"],
    populated: true,
  },

  // ---- Glossary Foundation Sprint — Batch 1 (30 entries) ----

  // General peptide science
  { slug: "peptide", term: "Peptide",
    short: "Short chain of amino-acid residues joined by peptide bonds, typically fewer than about 50 residues.",
    populated: true },
  { slug: "amino-acid", term: "Amino Acid",
    short: "Bifunctional organic molecule bearing both amino and carboxyl groups; the monomer unit of peptides and proteins.",
    populated: true },
  { slug: "peptide-bond", term: "Peptide Bond",
    short: "Covalent amide linkage between the carboxyl of one amino acid and the amino group of the next, releasing water.",
    populated: true },
  { slug: "lyophilisation", term: "Lyophilisation",
    short: "Freeze-drying — low-temperature dehydration of a frozen sample by vacuum sublimation.",
    populated: true },
  { slug: "lyophilised-powder", term: "Lyophilised Powder",
    short: "Dry porous cake or powder produced by freeze-drying an aqueous peptide solution.",
    populated: true },
  { slug: "reconstitution", term: "Reconstitution",
    short: "Aseptic dissolution of a lyophilised peptide in a defined volume of sterile diluent.",
    populated: true },
  { slug: "bioavailability", term: "Bioavailability",
    short: "Fraction of an administered dose that reaches the systemic circulation in an active form.",
    populated: true },
  { slug: "half-life", term: "Half-life",
    short: "Time required for the plasma concentration of a compound to fall to half of its initial value.",
    populated: true },
  { slug: "stability", term: "Stability",
    short: "Capacity of a peptide to retain chemical structure, purity and activity over time under defined storage.",
    populated: true },
  { slug: "molecular-weight", term: "Molecular Weight",
    short: "Sum of atomic weights of all atoms in a molecule; for peptides, residue masses minus one water per bond.",
    populated: true },

  // Pharmacology
  { slug: "agonist", term: "Agonist",
    short: "Ligand that binds a receptor and produces the functional response of the endogenous activator.",
    populated: true },
  { slug: "antagonist", term: "Antagonist",
    short: "Ligand that binds a receptor without activating it and blocks the effect of an agonist.",
    populated: true },
  { slug: "partial-agonist", term: "Partial Agonist",
    short: "Ligand that activates a receptor but produces a lower maximal response than a full agonist.",
    populated: true },
  { slug: "receptor", term: "Receptor",
    short: "Cellular protein that binds a specific ligand and initiates a defined intracellular signalling event.",
    populated: true },
  { slug: "ligand", term: "Ligand",
    short: "Molecule that binds a receptor or other biomolecule with defined affinity to form a reversible complex.",
    populated: true },
  { slug: "affinity", term: "Affinity",
    short: "Thermodynamic strength of a ligand–receptor interaction, quantified by the dissociation constant Kd.",
    populated: true },
  { slug: "potency", term: "Potency",
    short: "Concentration of a ligand required to produce a defined functional response (typically EC50 or IC50).",
    populated: true },
  { slug: "ec50", term: "EC50",
    short: "Concentration of an agonist producing half of its own maximal response in a defined assay.",
    populated: true },
  { slug: "ic50", term: "IC50",
    short: "Concentration of an inhibitor that reduces a defined response by 50% in a given assay system.",
    populated: true },
  { slug: "pharmacodynamics", term: "Pharmacodynamics",
    short: "Branch of pharmacology describing what a compound does to the organism and the mechanism responsible.",
    populated: true },

  // Receptor biology
  { slug: "gpcr", term: "GPCR",
    short: "G-protein-coupled receptor — seven-transmembrane family that transduces ligand binding via heterotrimeric G proteins.",
    populated: true },
  { slug: "signal-transduction", term: "Signal Transduction",
    short: "Cascade of intracellular events by which a receptor converts a ligand-binding event into a cellular response.",
    populated: true },
  { slug: "second-messenger", term: "Second Messenger",
    short: "Small intracellular molecule that relays and amplifies signals from a receptor to downstream effectors.",
    populated: true },
  { slug: "camp", term: "cAMP",
    short: "Cyclic adenosine 3′,5′-monophosphate — the central second messenger downstream of Gs-coupled receptors.",
    populated: true },
  { slug: "protein-kinase-a", term: "Protein Kinase A",
    short: "cAMP-dependent serine/threonine kinase that phosphorylates intracellular substrates on receptor activation.",
    populated: true },

  // Laboratory
  { slug: "hplc", term: "HPLC",
    short: "High-performance liquid chromatography — the standard technique for assessing peptide purity.",
    populated: true },
  { slug: "lc-ms", term: "LC-MS",
    short: "Liquid chromatography–mass spectrometry — hyphenated technique confirming peptide identity by intact mass.",
    populated: true },
  { slug: "endotoxin", term: "Endotoxin",
    short: "Lipopolysaccharide from Gram-negative bacteria; a pyrogenic contaminant assayed during peptide manufacture.",
    populated: true },
  { slug: "lal-assay", term: "LAL Assay",
    short: "Limulus amebocyte lysate assay — the standard method for detecting and quantifying bacterial endotoxin.",
    populated: true },
  { slug: "certificate-of-analysis", term: "Certificate of Analysis",
    short: "Batch-specific quality document reporting identity, purity, endotoxin and related analytical results.",
    populated: true },

  // ---- Glossary Batch 2 — Semaglutide cluster (Authority Sprint 2B) ----
  { slug: "glp-1", term: "GLP-1",
    short: "Glucagon-like peptide-1 — an intestinal incretin hormone that potentiates glucose-dependent insulin secretion.",
    relatedCompoundSlugs: ["semaglutide"], relatedMechanismIds: ["glp1r"], populated: true },
  { slug: "incretin", term: "Incretin",
    short: "Gut-derived peptide hormone (GLP-1, GIP) that amplifies insulin secretion in response to oral nutrient intake.",
    relatedCompoundSlugs: ["semaglutide", "retatrutide"], populated: true },
  { slug: "incretin-effect", term: "Incretin Effect",
    short: "Greater insulin release from oral than intravenous glucose at equivalent glycaemia, mediated by GLP-1 and GIP.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "glp-1-receptor-agonist", term: "GLP-1 Receptor Agonist",
    short: "Pharmacological class of peptides and small molecules that activate the GLP-1 receptor.",
    relatedCompoundSlugs: ["semaglutide"], relatedMechanismIds: ["glp1r"], populated: true },
  { slug: "biased-agonism", term: "Biased Agonism",
    short: "Ligand-selective preference for one branch of a receptor's signalling output over another (e.g. G-protein vs β-arrestin).",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "beta-arrestin", term: "Beta-Arrestin",
    short: "Adaptor protein family that binds phosphorylated GPCRs, driving receptor internalisation and arrestin-dependent signalling.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "camp-pka-signalling", term: "cAMP / PKA Signalling",
    short: "Canonical GPCR signalling module: Gαs elevates cAMP, activating protein kinase A on intracellular substrates.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "epac2", term: "EPAC2",
    short: "Exchange protein directly activated by cAMP (isoform 2); a PKA-independent cAMP effector important in β-cell exocytosis.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "gastric-emptying", term: "Gastric Emptying",
    short: "Rate at which stomach contents transit into the duodenum; slowed by GLP-1R activation via vagal pathways.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "pomc-neuron", term: "POMC Neuron",
    short: "Hypothalamic arcuate-nucleus neuron expressing proopiomelanocortin; anorexigenic node in central appetite regulation.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "npy-neuron", term: "NPY Neuron",
    short: "Hypothalamic arcuate-nucleus neuron co-expressing NPY and AgRP; orexigenic node in central appetite regulation.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "insulinotropic", term: "Insulinotropic",
    short: "Property of stimulating insulin secretion from pancreatic β-cells, typically in a glucose-dependent manner for incretins.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "glucagonostatic", term: "Glucagonostatic",
    short: "Property of suppressing glucagon secretion from pancreatic α-cells, contributing to reduced hepatic glucose output.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "acylation", term: "Acylation",
    short: "Covalent attachment of an acyl (typically fatty-acid) group to a peptide side chain to modify pharmacokinetics.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "albumin-binding", term: "Albumin Binding",
    short: "Reversible non-covalent association of a molecule with serum albumin, prolonging plasma residence.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "snac", term: "SNAC",
    short: "Sodium N-[8-(2-hydroxybenzoyl)amino]caprylate — the absorption enhancer used in oral Semaglutide.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "subcutaneous-administration", term: "Subcutaneous Administration",
    short: "Delivery of a drug into the subcutaneous fat, providing slow systemic absorption from the injection depot.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "steady-state", term: "Steady State",
    short: "Pharmacokinetic condition in which drug input rate equals elimination rate — reached after ~5 half-lives of regular dosing.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "receptor-internalisation", term: "Receptor Internalisation",
    short: "Endocytic removal of an activated receptor from the plasma membrane, typically after β-arrestin recruitment.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "desensitisation", term: "Desensitisation",
    short: "Diminished receptor responsiveness during sustained agonist exposure, mediated by phosphorylation and internalisation.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "mace", term: "MACE",
    short: "Major adverse cardiovascular events — composite endpoint of cardiovascular death, non-fatal myocardial infarction and non-fatal stroke.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "dio-model", term: "DIO Model",
    short: "Diet-induced obesity model — rodent (typically mouse or rat) fed a high-fat diet to model obesity and metabolic dysregulation.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "native-glp-1", term: "Native GLP-1",
    short: "Endogenous glucagon-like peptide-1 (GLP-1(7-37) / GLP-1(7-36)amide) — rapidly degraded by DPP-4 in plasma.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "oral-semaglutide", term: "Oral Semaglutide",
    short: "Oral tablet formulation of Semaglutide co-formulated with the absorption enhancer SNAC.",
    relatedCompoundSlugs: ["semaglutide"], populated: true },
  { slug: "semaglutide", term: "Semaglutide",
    short: "Long-acting synthetic GLP-1 receptor agonist derived from GLP-1(7-37) with a C18 fatty-di-acid supporting albumin binding.",
    relatedCompoundSlugs: ["semaglutide"], relatedMechanismIds: ["glp1r"], populated: true },

  // ---- Glossary Batch 3 — Tirzepatide cluster (Authority Sprint 3B) ----
  { slug: "dual-incretin-agonism", term: "Dual Incretin Agonism",
    short: "Concurrent activation of the GIP and GLP-1 receptors by a single ligand, exemplified by Tirzepatide.",
    relatedCompoundSlugs: ["tirzepatide"], relatedMechanismIds: ["glp1r", "gipr"], populated: true },
  { slug: "gip-adipocyte-axis", term: "GIP-Adipocyte Axis",
    short: "GIP-receptor signalling on adipocytes that modulates lipid handling and insulin sensitivity in adipose tissue.",
    relatedCompoundSlugs: ["tirzepatide"], relatedMechanismIds: ["gipr"], populated: true },
  { slug: "satiety-signalling", term: "Satiety Signalling",
    short: "Integrated central-nervous-system pathways in the hypothalamus and hindbrain that translate incretin engagement into reduced food intake.",
    relatedCompoundSlugs: ["tirzepatide", "semaglutide"], populated: true },
  { slug: "gs-protein", term: "Gs Protein",
    short: "Stimulatory heterotrimeric G protein (Gαs) that couples class B GPCRs to adenylyl cyclase and cAMP production.",
    relatedCompoundSlugs: ["tirzepatide"], populated: true },
  { slug: "c20-fatty-diacid", term: "C20 Fatty Diacid",
    short: "Twenty-carbon dicarboxylic acid used as the albumin-binding side chain of Tirzepatide, attached at Lys20 via a γGlu-2xOEG spacer.",
    relatedCompoundSlugs: ["tirzepatide"], populated: true },
  { slug: "weekly-dosing-pharmacokinetics", term: "Weekly Dosing Pharmacokinetics",
    short: "Pharmacokinetic profile — typically half-life of several days plus reversible albumin binding — that supports once-weekly subcutaneous administration.",
    relatedCompoundSlugs: ["tirzepatide", "semaglutide"], populated: true },
  { slug: "surpass-programme", term: "SURPASS Programme",
    short: "Randomised trial programme evaluating Tirzepatide in adults with type 2 diabetes across monotherapy and active-comparator studies (SURPASS-1 through SURPASS-5).",
    relatedCompoundSlugs: ["tirzepatide"], populated: true },
  { slug: "surmount-programme", term: "SURMOUNT Programme",
    short: "Randomised trial programme evaluating Tirzepatide for weight management in adults with overweight or obesity (SURMOUNT-1 onwards).",
    relatedCompoundSlugs: ["tirzepatide"], populated: true },
  { slug: "hba1c-endpoint", term: "HbA1c Endpoint",
    short: "Glycated haemoglobin measured as a percentage; standard endpoint for glycaemic-control research reflecting average blood glucose over the preceding two to three months.",
    relatedCompoundSlugs: ["tirzepatide", "semaglutide"], populated: true },
];


// ---------------------------------------------------------------------------
// Reading pathways — component-driven, content-free.
// ---------------------------------------------------------------------------

export type PathwayStepKind =
  | "start"
  | "mechanism"
  | "compound"
  | "method"
  | "comparison"
  | "reading";

export interface PathwayStep {
  kind: PathwayStepKind;
  label: string;
  hint?: string;
  to?: string;
}

/** The default "how to read this hub" pathway. Consumed by ReadingPathway. */
export const defaultReadingPathway: readonly PathwayStep[] = [
  { kind: "start", label: "Start Here", hint: "Orient yourself in the Research Hub", to: "/research-hub" },
  { kind: "mechanism", label: "Mechanism", hint: "Understand the receptor pathway", to: "/research-hub/mechanisms" },
  { kind: "compound", label: "Compound", hint: "Read the compound monograph", to: "/compounds" },
  { kind: "method", label: "Laboratory Method", hint: "Confirm handling and analytical procedure", to: "/research-hub/methodology" },
  { kind: "comparison", label: "Comparison", hint: "Contrast with related compounds", to: "/research-hub/comparisons" },
  { kind: "reading", label: "Related Reading", hint: "Continue with linked guides and literature", to: "/research-hub/literature" },
];

// ---------------------------------------------------------------------------
// Helpers — keep call sites terse and typed.
// ---------------------------------------------------------------------------

export function getCategory(id: ResearchCategoryId): ResearchCategory | undefined {
  return researchCategories.find((c) => c.id === id);
}

export function getRelatedCategories(id: ResearchCategoryId): ResearchCategory[] {
  const cat = getCategory(id);
  if (!cat) return [];
  return cat.related
    .map((rid) => getCategory(rid))
    .filter((c): c is ResearchCategory => !!c);
}

export function guidesInCategory(id: ResearchCategoryId): Guide[] {
  return guides.filter((g) => g.categoryId === id);
}

export function compoundsInFamily(familyId: CompoundFamilyId): CompoundEntry[] {
  return compoundEntries.filter((c) => c.familyId === familyId);
}

export function compoundsByMechanism(mechanismId: MechanismGroupId): CompoundEntry[] {
  return compoundEntries.filter((c) => c.mechanismIds?.includes(mechanismId));
}

export function guidesByCompound(compoundSlug: string): Guide[] {
  return guides.filter((g) => g.compoundSlugs?.includes(compoundSlug));
}

export function guidesByMechanism(mechanismId: MechanismGroupId): Guide[] {
  return guides.filter((g) => g.mechanismIds?.includes(mechanismId));
}

export function guidesByArea(areaId: ResearchAreaId): Guide[] {
  return guides.filter((g) => g.areaIds?.includes(areaId));
}

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

export function getCompoundEntry(slug: string): CompoundEntry | undefined {
  return compoundEntries.find((c) => c.slug === slug);
}

export function getGlossaryTerm(slug: string): GlossaryTerm | undefined {
  return glossaryTerms.find((t) => t.slug === slug);
}

// ---------------------------------------------------------------------------
// Authority Sprint 2D — Comparison entities
// ---------------------------------------------------------------------------

export interface ComparisonEntry {
  slug: string;
  title: string;
  summary: string;
  compoundSlugs: readonly string[];
  mechanismIds?: readonly MechanismGroupId[];
  areaIds?: readonly ResearchAreaId[];
  guideSlugs?: readonly string[];
  studySlugs?: readonly string[];
  readingMinutes?: number;
  updated: string;
  author: string;
  reviewer: string;
  populated: boolean;
}

const allComparisons: readonly ComparisonEntry[] = [
  {
    slug: "semaglutide-vs-retatrutide",
    title: "Semaglutide vs Retatrutide",
    summary:
      "Side-by-side comparison of Semaglutide (GLP-1 mono-agonist) and Retatrutide (GLP-1/GIP/GCG triple agonist) — receptor coverage, structural chemistry, pharmacokinetics, evidence maturity and research applications.",
    compoundSlugs: ["semaglutide", "retatrutide"],
    mechanismIds: ["glp1r", "gipr", "gcgr"],
    areaIds: ["receptor-studies"],
    guideSlugs: [
      "what-is-semaglutide",
      "semaglutide-mechanism-of-action",
      "triple-agonists-explained",
      "glp-1-receptor-explained",
    ],
    studySlugs: ["sustain-6", "select-trial"],
    readingMinutes: 9,
    updated: "2026-10-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "semaglutide-vs-tirzepatide",
    title: "Semaglutide vs Tirzepatide",
    summary:
      "Comparison of Semaglutide (GLP-1 mono-agonist) and Tirzepatide (GLP-1/GIP dual agonist) — receptor coverage, structural chemistry, pharmacokinetics and the published head-to-head evidence base.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r", "gipr"],
    areaIds: ["receptor-studies"],
    guideSlugs: [
      "what-is-semaglutide",
      "semaglutide-mechanism-of-action",
      "glp-1-receptor-explained",
    ],
    studySlugs: ["sustain-6", "step-programme"],
    readingMinutes: 9,
    updated: "2026-10-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "semaglutide-vs-liraglutide",
    title: "Semaglutide vs Liraglutide",
    summary:
      "Comparison of Semaglutide (once-weekly, C18 di-acid) and Liraglutide (once-daily, C16 mono-acid) — shared receptor pharmacology, differing acylation chemistry, pharmacokinetics and evidence base.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    areaIds: ["receptor-studies", "peptide-chemistry"],
    guideSlugs: [
      "albumin-binding-half-life-extension",
      "semaglutide-pharmacokinetics",
      "glp-1-receptor-explained",
    ],
    studySlugs: ["sustain-6"],
    readingMinutes: 8,
    updated: "2026-10-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
];

export const comparisons: readonly ComparisonEntry[] = allComparisons.filter((c) => !isUnpublishedComparisonSlug(c.slug));

export function getComparison(slug: string): ComparisonEntry | undefined {
  return comparisons.find((c) => c.slug === slug);
}

export function comparisonsByCompound(compoundSlug: string): ComparisonEntry[] {
  return comparisons.filter((c) => c.compoundSlugs.includes(compoundSlug));
}

// ---------------------------------------------------------------------------
// Authority Sprint 2D — Study (literature) entities
// ---------------------------------------------------------------------------

export type StudyType =
  | "randomised-controlled-trial"
  | "cardiovascular-outcomes-trial"
  | "kidney-outcomes-trial"
  | "programme"
  | "meta-analysis"
  | "systematic-review"
  | "preclinical"
  | "mechanistic";

export type EvidenceTier =
  | "landmark-rct"
  | "large-rct"
  | "programme-summary"
  | "supporting-rct"
  | "preclinical"
  | "review";

export interface StudyEntry {
  slug: string;
  title: string;
  shortName?: string;
  /** Primary citation identifiers. Studies representing an umbrella programme
   *  may leave PMID/DOI blank on the parent record. */
  pmid?: string;
  doi?: string;
  journal?: string;
  year: number;
  studyType: StudyType;
  evidenceTier: EvidenceTier;
  summary: string;
  compoundSlugs: readonly string[];
  mechanismIds?: readonly MechanismGroupId[];
  pathwayIds?: readonly string[];
  areaIds?: readonly ResearchAreaId[];
  guideSlugs?: readonly string[];
  updated: string;
  author: string;
  reviewer: string;
  populated: boolean;
}

export const studies: readonly StudyEntry[] = [
  {
    slug: "sustain-6",
    title: "SUSTAIN-6 — Semaglutide and cardiovascular outcomes in type 2 diabetes",
    shortName: "SUSTAIN-6",
    pmid: "27633186",
    doi: "10.1056/NEJMoa1607141",
    journal: "New England Journal of Medicine",
    year: 2016,
    studyType: "cardiovascular-outcomes-trial",
    evidenceTier: "landmark-rct",
    summary:
      "Randomised double-blind trial evaluating cardiovascular outcomes of once-weekly subcutaneous Semaglutide versus placebo in adults with type 2 diabetes at high cardiovascular risk.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["camp-pka", "glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: [
      "semaglutide-mechanism-of-action",
      "semaglutide-research-applications",
    ],
    updated: "2026-10-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "step-programme",
    title: "STEP programme — Semaglutide Treatment Effect in People with Obesity",
    shortName: "STEP",
    doi: "10.1056/NEJMoa2032183",
    journal: "New England Journal of Medicine (STEP-1 lead publication)",
    year: 2021,
    studyType: "programme",
    evidenceTier: "programme-summary",
    summary:
      "Randomised trial programme evaluating once-weekly subcutaneous Semaglutide for weight management in adults with overweight or obesity, across multiple populations and comparators (STEP-1 through STEP-8).",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: [
      "semaglutide-research-applications",
      "what-is-semaglutide",
    ],
    updated: "2026-10-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "select-trial",
    title: "SELECT — Semaglutide and cardiovascular outcomes in obesity without diabetes",
    shortName: "SELECT",
    pmid: "37952131",
    doi: "10.1056/NEJMoa2307563",
    journal: "New England Journal of Medicine",
    year: 2023,
    studyType: "cardiovascular-outcomes-trial",
    evidenceTier: "landmark-rct",
    summary:
      "Randomised double-blind trial of once-weekly subcutaneous Semaglutide versus placebo in adults with overweight or obesity and established cardiovascular disease, without diabetes.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["semaglutide-research-applications"],
    updated: "2026-10-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "flow-trial",
    title: "FLOW — Semaglutide and kidney outcomes in type 2 diabetes",
    shortName: "FLOW",
    pmid: "38785209",
    doi: "10.1056/NEJMoa2403347",
    journal: "New England Journal of Medicine",
    year: 2024,
    studyType: "kidney-outcomes-trial",
    evidenceTier: "landmark-rct",
    summary:
      "Randomised double-blind trial of once-weekly subcutaneous Semaglutide versus placebo evaluating kidney and cardiovascular outcomes in adults with type 2 diabetes and chronic kidney disease.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["semaglutide-research-applications"],
    updated: "2026-10-15",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  // -------------------------------------------------------------------
  // Research Literature Programme 1 — landmark trial entries
  // -------------------------------------------------------------------
  {
    slug: "step-1",
    title: "STEP-1 — Semaglutide 2.4 mg in overweight or obesity",
    shortName: "STEP-1",
    pmid: "33567185",
    doi: "10.1056/NEJMoa2032183",
    journal: "New England Journal of Medicine",
    year: 2021,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "68 weeks Phase 3 study of Semaglutide (1,961 participants; Wilding et al. 2021). Design and citation only; results are in the publication.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["what-is-semaglutide", "semaglutide-mechanism-of-action"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "step-2",
    title: "STEP-2 — Semaglutide 2.4 mg in overweight or obesity with T2D",
    shortName: "STEP-2",
    pmid: "33667417",
    doi: "10.1016/S0140-6736(21)00213-0",
    journal: "Lancet",
    year: 2021,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "68 weeks Phase 3 study of Semaglutide (1,210 participants; Davies et al. 2021). Design and citation only; results are in the publication.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["semaglutide-mechanism-of-action"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "step-3",
    title: "STEP-3 — Semaglutide 2.4 mg + intensive behavioural therapy",
    shortName: "STEP-3",
    pmid: "33625476",
    doi: "10.1001/jama.2021.1831",
    journal: "JAMA",
    year: 2021,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "68 weeks Phase 3 study of Semaglutide (611 participants; Wadden et al. 2021). Design and citation only; results are in the publication.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["semaglutide-research-applications"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "step-4",
    title: "STEP-4 — Weight-loss maintenance vs Semaglutide withdrawal",
    shortName: "STEP-4",
    pmid: "33755728",
    doi: "10.1001/jama.2021.3224",
    journal: "JAMA",
    year: 2021,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "68 weeks in total (20-week run-in plus 48 weeks randomised) Phase 3 study of Semaglutide (803 participants; Rubino et al. 2021). Design and citation only; results are in the publication.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["semaglutide-research-applications"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "step-5",
    title: "STEP-5 — Two-year Semaglutide 2.4 mg in overweight/obesity",
    shortName: "STEP-5",
    pmid: "36216945",
    doi: "10.1038/s41591-022-02026-4",
    journal: "Nature Medicine",
    year: 2022,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "104 weeks Phase 3 study of Semaglutide (304 participants; Garvey et al. 2022). Design and citation only; results are in the publication.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["semaglutide-research-applications"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "step-8",
    title: "STEP-8 — Semaglutide 2.4 mg vs Liraglutide 3.0 mg",
    shortName: "STEP-8",
    pmid: "35015037",
    doi: "10.1001/jama.2021.23619",
    journal: "JAMA",
    year: 2022,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "68 weeks Phase 3 study of Semaglutide (338 participants; Rubino et al. 2022). Design and citation only; results are in the publication.",
    compoundSlugs: ["semaglutide"],
    mechanismIds: ["glp1r"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["semaglutide-research-applications"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "surpass-1",
    title: "SURPASS-1 — Tirzepatide monotherapy in T2D",
    shortName: "SURPASS-1",
    pmid: "34186022",
    doi: "10.1016/S0140-6736(21)01324-6",
    journal: "Lancet",
    year: 2021,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "40 weeks Phase 3 study of Tirzepatide (478 participants; Rosenstock et al. 2021). Design and citation only; results are in the publication.",
    compoundSlugs: ["tirzepatide"],
    mechanismIds: ["glp1r", "gipr"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["what-is-tirzepatide", "tirzepatide-mechanism-of-action"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "surpass-2",
    title: "SURPASS-2 — Tirzepatide vs Semaglutide 1 mg in T2D",
    shortName: "SURPASS-2",
    pmid: "34170647",
    doi: "10.1056/NEJMoa2107519",
    journal: "New England Journal of Medicine",
    year: 2021,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "40 weeks Phase 3 study of Tirzepatide (1,879 participants; Frías et al. 2021). Design and citation only; results are in the publication.",
    compoundSlugs: ["tirzepatide", "semaglutide"],
    mechanismIds: ["glp1r", "gipr"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["tirzepatide-mechanism-of-action"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "surpass-3",
    title: "SURPASS-3 — Tirzepatide vs insulin degludec in T2D",
    shortName: "SURPASS-3",
    pmid: "34370970",
    doi: "10.1016/S0140-6736(21)01443-4",
    journal: "Lancet",
    year: 2021,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "52 weeks Phase 3 study of Tirzepatide (1,444 participants; Ludvik et al. 2021). Design and citation only; results are in the publication.",
    compoundSlugs: ["tirzepatide"],
    mechanismIds: ["glp1r", "gipr"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["tirzepatide-mechanism-of-action"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "surpass-4",
    title: "SURPASS-4 — Tirzepatide vs insulin glargine, elevated CV risk",
    shortName: "SURPASS-4",
    pmid: "34672967",
    doi: "10.1016/S0140-6736(21)02188-7",
    journal: "Lancet",
    year: 2021,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "52-week primary period, with up to 104 weeks of exposure Phase 3 study of Tirzepatide (2,002 participants; Del Prato et al. 2021). Design and citation only; results are in the publication.",
    compoundSlugs: ["tirzepatide"],
    mechanismIds: ["glp1r", "gipr"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["tirzepatide-mechanism-of-action"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "surpass-5",
    title: "SURPASS-5 — Tirzepatide added to titrated insulin glargine in T2D",
    shortName: "SURPASS-5",
    pmid: "35133415",
    doi: "10.1001/jama.2022.0078",
    journal: "JAMA",
    year: 2022,
    studyType: "randomised-controlled-trial",
    evidenceTier: "landmark-rct",
    summary:
      "40 weeks Phase 3 study of Tirzepatide (475 participants; Dahl et al. 2022). Design and citation only; results are in the publication.",
    compoundSlugs: ["tirzepatide"],
    mechanismIds: ["glp1r", "gipr"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["tirzepatide-mechanism-of-action"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "retatrutide-phase-2-obesity",
    title: "Retatrutide Phase 2 Obesity Trial",
    shortName: "Retatrutide Phase 2 (Obesity)",
    pmid: "37366315",
    doi: "10.1056/NEJMoa2301972",
    journal: "New England Journal of Medicine",
    year: 2023,
    studyType: "randomised-controlled-trial",
    evidenceTier: "large-rct",
    summary:
      "48 weeks Phase 2 study of Retatrutide (338 participants; Jastreboff et al. 2023). Design and citation only; results are in the publication.",
    compoundSlugs: ["retatrutide"],
    mechanismIds: ["glp1r", "gipr", "gcgr"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["what-is-retatrutide", "retatrutide-mechanism-of-action"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
  {
    slug: "retatrutide-phase-2-diabetes",
    title: "Retatrutide Phase 2 Diabetes Trial",
    shortName: "Retatrutide Phase 2 (Diabetes)",
    pmid: "37385280",
    doi: "10.1016/S0140-6736(23)01053-X",
    journal: "Lancet",
    year: 2023,
    studyType: "randomised-controlled-trial",
    evidenceTier: "large-rct",
    summary:
      "36 weeks Phase 2 study of Retatrutide (281 participants; Rosenstock et al. 2023). Design and citation only; results are in the publication.",
    compoundSlugs: ["retatrutide"],
    mechanismIds: ["glp1r", "gipr", "gcgr"],
    pathwayIds: ["glp1r-signalling"],
    areaIds: ["receptor-studies"],
    guideSlugs: ["retatrutide-mechanism-of-action"],
    updated: "2026-11-01",
    author: "orp-editorial-team",
    reviewer: "scientific-review-panel",
    populated: true,
  },
];

export function getStudy(slug: string): StudyEntry | undefined {
  return studies.find((s) => s.slug === slug);
}

export function studiesByCompound(compoundSlug: string): StudyEntry[] {
  return studies.filter((s) => s.compoundSlugs.includes(compoundSlug));
}

export function studiesByMechanism(mechanismId: MechanismGroupId): StudyEntry[] {
  return studies.filter((s) => s.mechanismIds?.includes(mechanismId));
}
