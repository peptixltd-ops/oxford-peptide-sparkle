// @ts-nocheck -- same convention as the other content clusters
/**
 * Four lab-method research guides, published 4 Dec 2026. Research use only.
 * Source drafts: /workspace/orp/lab-method-drafts-2026-12-04/.
 * No named authors or reviewers are claimed (noReviewer).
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
function TABLE({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}) {
  return (
    <div className="overflow-x-auto border border-navy-deep/10">
      <table className="w-full text-sm">
        <caption className="text-left px-4 py-2 text-xs font-semibold tracking-wide text-gold bg-navy-deep/5">
          {caption}
        </caption>
        <thead>
          <tr className="bg-navy-deep/5">
            {columns.map((c) => (
              <th key={c} scope="col" className="text-left px-4 py-2 font-semibold text-navy-deep border-b border-navy-deep/10">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="odd:bg-white even:bg-navy-deep/[0.02]">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-2 align-top border-b border-navy-deep/5 text-navy-deep/90">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const PUBLISHED = "2026-12-04";
const BAC_UPDATED = "2026-12-15"; // seo-quick-wins-20261215: diluent table and FAQ added

const bacteriostaticFaqs = [
  {
    question: "Is bacteriostatic water the same as sterile water?",
    answer:
      "No. Both start as sterile water, but bacteriostatic water also contains a preservative, most often 0.9% benzyl alcohol, which inhibits microbial growth when a vial is accessed more than once. Sterile water has nothing added.",
  },
  {
    question: "Which is better for laboratory reconstitution, bacteriostatic or sterile water?",
    answer:
      "Neither in every case. Bacteriostatic water suits a working stock that will be accessed repeatedly. Sterile water avoids adding a preservative that could affect the peptide, a cell-based assay or an analytical method. Where a published method or SOP names a diluent, use that.",
  },
  {
    question: "What can be used instead of bacteriostatic water?",
    answer:
      "In the laboratory, sterile water is the usual unpreserved alternative. Acetic acid water is not a substitute: it is chosen to help some peptides dissolve, not to preserve the solution.",
  },
  {
    question: "How long can bacteriostatic water be used once opened?",
    answer:
      "For the catalogue product, the technical data lists 28 days after first puncture and 2 years unopened, stored at 15–25 °C away from light. Record the date the vial was first opened.",
  },
];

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

const bacteriostaticWater: GuideContent = {
  slug: "bacteriostatic-water-vs-sterile-water-reconstitution",
  title: "Bacteriostatic vs Sterile Water for Lab Reconstitution",
  description: "How bacteriostatic water (0.9% benzyl alcohol) and sterile water differ as diluents for lyophilised peptide reference material. Laboratory use only.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: BAC_UPDATED,
  noReviewer: true,
  faqs: bacteriostaticFaqs,
  buildLayout: () => ({
    ...base,
    lastUpdated: BAC_UPDATED,
    hero: hero("METHODS GUIDE", "Bacteriostatic Water vs Sterile Water for Laboratory Reconstitution", "How two common aqueous diluents differ when dissolving lyophilised peptide reference material for in-vitro laboratory research."),
    quickAnswer: (
      <QuickAnswer>
        Sterile water has nothing added. Bacteriostatic water is sterile water plus an antimicrobial preservative, most often 0.9% benzyl alcohol, which inhibits microbial growth in a vial that is opened and accessed more than once. The choice is a trade-off: bacteriostatic water gives some microbial control across repeated access, while sterile water avoids adding a preservative that could affect the peptide, the assay or the analytical method. This page is general education for in-vitro laboratory research use only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Sterile water: water of a defined grade, sterilised, with no preservative. Once a container is opened it is normally treated as single-use or short-use.</li>
          <li>Bacteriostatic water: sterile water with a preservative. "Bacteriostatic" means growth is inhibited; it does not mean the contents are guaranteed sterile after repeated access.</li>
          <li>Main trade-off: microbial control versus preservative compatibility.</li>
          <li>Catalogue diluents on this site: <A href="/products/bacteriostatic-water">Bacteriostatic Water</A>, listed as 0.9% benzyl alcohol, and <A href="/products/acetic-acid-water">Acetic Acid Water</A>, listed as 0.6% acetic acid.</li>
        </UL>
        <H2>What each diluent is</H2>
        <P>
          Sterile water is water that has been sterilised and is supplied without an added antimicrobial agent. Its quality depends on the grade it is made to, which should be stated by the supplier.
        </P>
        <P>
          Bacteriostatic water starts from the same base and adds a preservative. A review by Meyer and colleagues reported benzyl alcohol and phenol as the two most common antimicrobial preservatives used with peptide and protein preparations [1]. In a laboratory, the practical difference is simple: a preserved diluent is suited to repeated withdrawals from a laboratory vial, while an unpreserved one is not.
        </P>
        <H2>Why a preservative is used at all</H2>
        <P>
          Each time a portion is withdrawn from a laboratory vial, micro-organisms can be introduced. A preservative is added so that any that arrive are inhibited rather than allowed to multiply. Pharmacopoeial chapters such as USP general chapter &lt;51&gt; describe how this is tested: a preparation is inoculated with defined organisms and the counts are followed over time [2]. Moser and Meyer compare how the major pharmacopoeias set up that test [3].
        </P>
        <P>
          Two cautions apply. These are development tests for formulated products, not evidence about a particular vial on a particular bench. And a preservative does not replace aseptic technique. Sterile handling, clean closures and minimal access remain the main controls. See the <A href="/research-hub/guides/laboratory-reconstitution-guide">Laboratory Reconstitution Guide</A> for the general procedure.
        </P>
        <H2>Where the preservative can matter</H2>
        <P>
          <strong>Peptide and protein stability.</strong> Roy and colleagues reconstituted freeze-dried recombinant human interleukin-1 receptor antagonist, a protein, with water containing 0.9% benzyl alcohol. They saw more aggregation than with water alone, and the amount depended on how well the protein's structure was kept during freeze-drying [4]. That result belongs to one protein and one formulation. It does not predict how a short peptide will behave, but it shows why compatibility should be checked rather than assumed.
        </P>
        <P>
          <strong>Cell-based assays.</strong> A preservative is a bioactive chemical. If any is carried into a cell culture, it can become an uncontrolled variable. A vehicle control made with the same diluent shows whether it matters.
        </P>
        <P>
          <strong>Analytical methods.</strong> A preservative can appear as an extra peak or ion in chromatography and mass spectrometry. Running a diluent blank identifies it. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What Is HPLC Purity Analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass Spectrometry for Peptide Identity</A>.
        </P>
        <P>
          <strong>Longer storage.</strong> Whether a reconstituted solution stays stable depends on the compound, the solvent and the temperature, not on the preservative alone. See the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>.
        </P>
        <H2>Side by side</H2>
        <TABLE
          caption="Side by side"
          columns={["Consideration", "Sterile water", "Bacteriostatic water"]}
          rows={[
            ["Added preservative", "None", "Yes, commonly 0.9% benzyl alcohol"],
            ["Repeated withdrawals from a laboratory vial", "Not designed for it", "Suited to repeated withdrawals"],
            ["Preservative as an assay variable", "Absent", "Present, so use a vehicle control"],
            ["Extra signal in HPLC or MS", "None from the preservative", "Possible; run a diluent blank"],
            ["Typical handling", "Open, use, discard or aliquot", "Aseptic technique, record the date first opened"],
          ]}
        />
        <H2>Three common diluents at a glance</H2>
        <TABLE
          caption="Bacteriostatic vs sterile vs acetic acid water"
          columns={["", "Bacteriostatic water", "Sterile water", "Acetic acid water"]}
          rows={[
            ["Composition", "Sterile water with 0.9% benzyl alcohol", "Sterile water, nothing added", "0.6% acetic acid in water"],
            ["Main purpose", "Microbial control across repeated withdrawals", "Plain diluent with no additive", "Slightly acidic pH to help some peptides dissolve"],
            ["Typical laboratory use", "Working stocks accessed more than once", "Single-use or preservative-sensitive work", "Peptides that dissolve poorly in neutral water"],
            ["Storage as supplied", "15–25 °C, away from light; 28 days after first puncture", "As labelled by the supplier", "Room temperature, away from light"],
          ]}
        />
        <P>
          Catalogue diluents: <A href="/products/bacteriostatic-water">Bacteriostatic Water (3 mL and 10 mL)</A> ·{" "}
          <A href="/products/acetic-acid-water">Acetic Acid Water (0.6%, 10 mL)</A> ·{" "}
          <A href="/shop/reconstitution-diluents">all reconstitution diluents</A>.
        </P>
        <H2>Acetic acid water is a different decision</H2>
        <P>
          <A href="/products/acetic-acid-water">Acetic Acid Water</A> is listed as a 0.6% acetic acid solution. It is chosen to change the solvent, not to preserve it. Some peptides dissolve more readily in a slightly acidic solution, and the compound-specific documentation or published method should say whether a standard water diluent is enough. Acetic acid water should not be treated as an antimicrobial alternative to bacteriostatic water. See also <A href="/research-hub/guides/acetic-acid-water-peptide-reconstitution">Acetic Acid Water for Reconstituting Lyophilised Research Peptides</A>.
        </P>
        <H2>Good record-keeping</H2>
        <UL>
          <li>Record the diluent type, supplier lot and the date the container was first opened.</li>
          <li>Label every working stock with the diluent used.</li>
          <li>Keep the same diluent across experiments that will be compared, or document the change.</li>
          <li>Use a diluent-only control wherever the assay or analysis could respond to it.</li>
        </UL>
        <H2>Frequently asked questions</H2>
        {bacteriostaticFaqs.map((f) => (
          <P key={f.question}>
            <strong>{f.question}</strong> {f.answer}
          </P>
        ))}
        <H2>What this page does not cover</H2>
        <P>
          This page concerns the laboratory reconstitution of reference material only. It gives no amounts or concentrations, and it does not describe use in people or animals. It does not replace a published method or a laboratory SOP; where those specify a diluent, they prevail.
        </P>
        <H2>References</H2>
        <OL>
          <li>Meyer BK, Ni A, Hu B, Shi L. Antimicrobial preservative use in parenteral products: past and present. J Pharm Sci. 2007;96(12):3155–3167. DOI: <A href="https://doi.org/10.1002/jps.20976" external>10.1002/jps.20976</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/17722087/" external>17722087</A>.</li>
          <li>United States Pharmacopeia. General Chapter &lt;51&gt; Antimicrobial Effectiveness Testing (official 1 May 2018). DOI: <A href="https://doi.org/10.31003/USPNF_M98790_03_01" external>10.31003/USPNF_M98790_03_01</A>.</li>
          <li>Moser CL, Meyer BK. Comparison of compendial antimicrobial effectiveness tests: a review. AAPS PharmSciTech. 2011;12(1):222–226. DOI: <A href="https://doi.org/10.1208/s12249-010-9575-9" external>10.1208/s12249-010-9575-9</A>. PMC: <A href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3066379/" external>PMC3066379</A>.</li>
          <li>Roy S, Jung R, Kerwin BA, Randolph TW, Carpenter JF. Effects of benzyl alcohol on aggregation of recombinant human interleukin-1-receptor antagonist in reconstituted lyophilized formulations. J Pharm Sci. 2005;94(2):382–396. DOI: <A href="https://doi.org/10.1002/jps.20258" external>10.1002/jps.20258</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/15614819/" external>15614819</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials referenced are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis, or therapeutic use.
        </P>
      </Prose>
    ),
  }),
};

const hplcPurity: GuideContent = {
  slug: "what-is-hplc-purity-analysis",
  title: "What Is HPLC Purity Analysis? A Lab Method Guide",
  description: "How reversed-phase HPLC separates a peptide sample, how area-percent purity is calculated from a chromatogram, and what the number does not show.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    hero: hero("METHODS GUIDE", "What Is HPLC Purity Analysis?", "How reversed-phase HPLC purity percentages are determined from a chromatogram, and how to read one."),
    quickAnswer: (
      <QuickAnswer>
        Reversed-phase high-performance liquid chromatography (RP-HPLC) separates the components of a dissolved peptide sample by how strongly they stick to a hydrophobic column. A detector records each component as a peak. The reported purity is usually the area of the main peak divided by the total area of all integrated peaks, at a stated wavelength and under a stated method. It is a relative chromatographic measurement. It is not the amount of peptide in a vial, and it does not confirm identity. This page is general education for in-vitro laboratory research use only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Technique: RP-HPLC with ultraviolet (UV) detection</li>
          <li>Typical output: a chromatogram (detector signal against time) and a table of peaks</li>
          <li>Typical purity figure: main-peak area ÷ total integrated peak area × 100</li>
          <li>Not measured by this figure: identity, net peptide content, water, counter-ions, endotoxin</li>
        </UL>
        <H2>How the separation works</H2>
        <P>
          A sample is carried by a liquid mobile phase through a column packed with a hydrophobic stationary phase, commonly silica bonded with C18 chains. The mobile phase is a mix of water and an organic solvent such as acetonitrile. Its organic proportion rises during the run, which is called a gradient. Components that bind weakly leave the column first, and more hydrophobic ones leave later. The time at which a component emerges is its retention time. Mant and colleagues review the HPLC modes used for peptides [1].
        </P>
        <P>
          Peptides carry charges, so the mobile phase usually contains a small amount of an acid that pairs with them. Trifluoroacetic acid is a common choice. Shibue and colleagues showed that the choice and concentration of such ion-pairing reagents changes how long peptides are retained and how they separate from one another [2]. A purity figure is therefore tied to the conditions that produced it.
        </P>
        <H2>How the detector sees peptides</H2>
        <P>
          Most peptide purity methods use UV absorbance at a short wavelength, where the peptide bond itself absorbs. Absorbance at 205 nm depends on the amino-acid sequence, which is why Anthis and Clore built a method to predict it from sequence [3]. This matters for interpretation. Two compounds with different sequences do not necessarily give the same signal per unit of material, so a peak's size is only an approximate guide to how much is present.
        </P>
        <H2>Reading a chromatogram</H2>
        <OL>
          <li>Find the axes: time along the bottom, detector response up the side.</li>
          <li>Locate the baseline and ignore the early disturbance where unretained material passes through.</li>
          <li>Identify the main peak by its retention time and size.</li>
          <li>Look at the smaller peaks before and after it.</li>
          <li>Check the peak table, which lists retention time and area for each integrated peak.</li>
        </OL>
        <P>
          A worked example with invented numbers: suppose four integrated peaks have areas of 18, 1,884, 62 and 36 area units. The total is 2,000. The main peak is 1,884 of 2,000, so the reported area-percent purity is 94.2%. These figures are illustrative only and do not describe any product.
        </P>
        <H2>What can distort the number</H2>
        <UL>
          <li><strong>Co-elution.</strong> An impurity that leaves the column at the same time as the main peak is counted as part of it. A longer or shallower gradient can reveal it.</li>
          <li><strong>Unequal response.</strong> Impurities with different sequences may absorb more or less than the main peptide at the chosen wavelength.</li>
          <li><strong>Integration rules.</strong> Where the software starts and ends a peak, and the smallest peak it counts, change the total.</li>
          <li><strong>Blank peaks.</strong> The gradient and the diluent, including any preservative in it, can produce peaks of their own. A blank run shows which ones to exclude.</li>
          <li><strong>Invisible material.</strong> Salts, water and many counter-ions are not detected at peptide wavelengths, so they do not reduce the area-percent figure even though they make up part of the weighed solid.</li>
          <li><strong>Overloading.</strong> Loading too much sample can broaden or saturate the main peak.</li>
        </UL>
        <H2>Method validation and system checks</H2>
        <P>
          A purity number is only as reliable as its method. The ICH Q2(R2) guideline sets out how analytical procedures are validated, covering characteristics such as specificity, accuracy, precision and range, and it describes system suitability tests that confirm the instrument and method are performing before results are accepted [4]. Many research-grade reports are not validated to that standard, so the method details matter even more.
        </P>
        <H2>Questions to ask of any purity figure</H2>
        <UL>
          <li>Which column, gradient and wavelength were used?</li>
          <li>Which batch was analysed, and on what date?</li>
          <li>Is the chromatogram itself shown, not just a number?</li>
          <li>What was the smallest peak integrated?</li>
          <li>Was identity confirmed separately? See <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass Spectrometry for Peptide Identity</A>.</li>
        </UL>
        <P>
          For how these measurements fit together, see <A href="/research-hub/guides/peptide-purity-testing-explained">Peptide purity testing explained</A>, <A href="/research-hub/guides/how-to-read-a-coa">How to read a certificate of analysis</A> and the <A href="/research-hub/glossary/hplc">HPLC glossary entry</A>.
        </P>
        <H2>What this page does not cover</H2>
        <P>
          This page explains a method in general terms. It does not report any supplier's results, and it makes no statement about the testing of any item sold on this site. It gives no dosing, health or veterinary information.
        </P>
        <H2>References</H2>
        <OL>
          <li>Mant CT, Chen Y, Yan Z, Popa TV, Kovacs JM, Mills JB, Tripet BP, Hodges RS. HPLC analysis and purification of peptides. Methods Mol Biol. 2007;386:3–55. DOI: <A href="https://doi.org/10.1007/978-1-59745-430-8_1" external>10.1007/978-1-59745-430-8_1</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/18604941/" external>18604941</A>.</li>
          <li>Shibue M, Mant CT, Hodges RS. Effect of anionic ion-pairing reagent concentration (1–60 mM) on reversed-phase liquid chromatography elution behaviour of peptides. J Chromatogr A. 2005;1080(1):58–67. DOI: <A href="https://doi.org/10.1016/j.chroma.2005.02.047" external>10.1016/j.chroma.2005.02.047</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/16013615/" external>16013615</A>.</li>
          <li>Anthis NJ, Clore GM. Sequence-specific determination of protein and peptide concentrations by absorbance at 205 nm. Protein Sci. 2013;22(6):851–858. DOI: <A href="https://doi.org/10.1002/pro.2253" external>10.1002/pro.2253</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/23526461/" external>23526461</A>.</li>
          <li>International Council for Harmonisation. ICH Q2(R2) Validation of analytical procedures. Final version adopted 1 November 2023. <A href="https://database.ich.org/sites/default/files/ICH_Q2%28R2%29_Guideline_2023_1130.pdf" external>ICH Q2(R2) guideline (PDF)</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials referenced are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis, or therapeutic use.
        </P>
      </Prose>
    ),
  }),
};

const massSpec: GuideContent = {
  slug: "mass-spectrometry-peptide-identity",
  title: "Mass Spectrometry for Peptide Identity: ESI, MALDI, LC-MS",
  description: "How ESI, MALDI and LC-MS measure peptide mass, how to read charge states and mass error, and what a mass match does and does not show.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    hero: hero("METHODS GUIDE", "Mass Spectrometry for Peptide Identity: ESI, MALDI and LC-MS", "How mass spectrometry is used to check a peptide's identity, and how to read the mass confirmation."),
    quickAnswer: (
      <QuickAnswer>
        A mass spectrometer measures the mass-to-charge ratio (m/z) of ions. To check identity, the measured mass of a peptide is compared with the mass calculated from its expected sequence. Electrospray ionisation (ESI) and matrix-assisted laser desorption/ionisation (MALDI) are the two main ways of turning peptides into gas-phase ions, and LC-MS couples ESI to liquid chromatography. A match supports the presence of a species with the expected mass. It does not, by itself, show purity, quantity, correct sequence order or activity. This page is general education for in-vitro laboratory research use only.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Measured quantity: m/z, converted to a molecular mass</li>
          <li>Identity check: observed mass versus theoretical mass for the expected sequence</li>
          <li>Common ionisation: ESI (from solution) and MALDI (from a dried matrix spot)</li>
          <li>Related technique: tandem MS (MS/MS), which fragments a selected ion to read sequence information</li>
        </UL>
        <H2>ESI and MALDI</H2>
        <P>
          In electrospray ionisation, a solution is sprayed through a charged capillary and gas-phase ions form. Fenn and colleagues described how large molecules produce a series of peaks from multiply charged ions, each differing by one charge from its neighbour [1]. This is why a peptide analysed by ESI shows several peaks rather than one.
        </P>
        <P>
          In MALDI, the sample is dried with a light-absorbing matrix on a target plate and a laser pulse desorbs and ionises it. Karas and Hillenkamp reported laser desorption ionisation of proteins above 10,000 daltons [2]. MALDI spectra of peptides commonly show mainly singly charged ions, so the peak sits at close to the mass plus one proton.
        </P>
        <P>
          Domon and Aebersold review how these ionisation methods and the analysers behind them are used for biomolecules [3].
        </P>
        <H2>Where LC-MS fits</H2>
        <P>
          In LC-MS, an HPLC column feeds directly into an ESI source. A mass spectrum is recorded across the run, so each chromatographic peak has its own mass. That links the two measurements: the main peak can be checked for the expected mass, and smaller peaks can be checked for masses that suggest related species. Some acids used to improve UV chromatography can reduce ESI signal, so LC-MS methods may use different mobile-phase additives from a UV-only method. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What Is HPLC Purity Analysis?</A> and the <A href="/research-hub/glossary/lc-ms">LC-MS glossary entry</A>.
        </P>
        <H2>Reading the mass confirmation</H2>
        <P>
          <strong>Charge states.</strong> For a molecule of neutral mass M, an ion carrying n added protons appears at m/z = (M + n × 1.00728) / n. As an invented example, a peptide of neutral mass 2,000.000 Da would give a 2+ ion at m/z 1001.007 and a 3+ ion at m/z 667.674. Software then works backwards from the series of peaks to a single mass, called deconvolution.
        </P>
        <P>
          <strong>Monoisotopic and average mass.</strong> Monoisotopic mass uses the most abundant isotope of each element. Average mass weights every isotope by natural abundance. Small peptides are usually reported by monoisotopic mass. The two differ more as size grows, so the report should say which one is quoted. The IUPAC recommendations define these terms [4].
        </P>
        <P>
          <strong>Mass error.</strong> The difference between observed and theoretical mass is often given in parts per million (ppm). For example, an observed 2,000.010 against a theoretical 2,000.000 is 0.010 ÷ 2,000 × 1,000,000 = 5 ppm. A small error supports the match. A large one suggests a different species, a wrong assignment or a calibration problem.
        </P>
        <P>
          <strong>Other peaks.</strong> Extra peaks are common. A sodium adduct sits about 22 Da above the protonated ion. Differences matching one amino-acid residue can point to a related sequence with a residue missing. A report should explain peaks it does not assign.
        </P>
        <H2>Sequence information from MS/MS</H2>
        <P>
          In tandem MS, a chosen ion is broken into fragments and the fragment masses are measured. Steen and Mann describe how fragment series from the two ends of the peptide are read to deduce sequence [5]. That gives much stronger evidence of identity than an intact mass alone, but it is not always performed.
        </P>
        <H2>What a mass match does not show</H2>
        <UL>
          <li><strong>Purity.</strong> Ion signal strength is not proportional to amount for all species, so a spectrum does not give a purity percentage.</li>
          <li><strong>Quantity.</strong> The result does not say how much peptide is in a vial.</li>
          <li><strong>Isomers.</strong> Species with the same composition, such as a sequence with two residues swapped, have the same mass.</li>
          <li><strong>Activity.</strong> A correct mass says nothing about biological behaviour.</li>
        </UL>
        <P>
          Mass spectrometry and HPLC answer different questions, which is why they are normally reported together. The wider picture is set out in <A href="/research-hub/guides/peptide-purity-testing-explained">Peptide purity testing explained</A> and <A href="/research-hub/guides/how-to-read-a-coa">How to read a certificate of analysis</A>.
        </P>
        <H2>What this page does not cover</H2>
        <P>
          This page explains a method in general terms. It reports no supplier's results and makes no statement about the testing of any item sold on this site. It gives no dosing, health or veterinary information.
        </P>
        <H2>References</H2>
        <OL>
          <li>Fenn JB, Mann M, Meng CK, Wong SF, Whitehouse CM. Electrospray ionization for mass spectrometry of large biomolecules. Science. 1989;246(4926):64–71. DOI: <A href="https://doi.org/10.1126/science.2675315" external>10.1126/science.2675315</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/2675315/" external>2675315</A>.</li>
          <li>Karas M, Hillenkamp F. Laser desorption ionization of proteins with molecular masses exceeding 10,000 daltons. Anal Chem. 1988;60(20):2299–2301. DOI: <A href="https://doi.org/10.1021/ac00171a028" external>10.1021/ac00171a028</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/3239801/" external>3239801</A>.</li>
          <li>Domon B, Aebersold R. Mass spectrometry and protein analysis. Science. 2006;312(5771):212–217. DOI: <A href="https://doi.org/10.1126/science.1124619" external>10.1126/science.1124619</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/16614208/" external>16614208</A>.</li>
          <li>Murray KK, Boyd RK, Eberlin MN, Langley GJ, Li L, Naito Y. Definitions of terms relating to mass spectrometry (IUPAC Recommendations 2013). Pure Appl Chem. 2013;85(7):1515–1609. DOI: <A href="https://doi.org/10.1351/PAC-REC-06-04-06" external>10.1351/PAC-REC-06-04-06</A>.</li>
          <li>Steen H, Mann M. The ABC's (and XYZ's) of peptide sequencing. Nat Rev Mol Cell Biol. 2004;5(9):699–711. DOI: <A href="https://doi.org/10.1038/nrm1468" external>10.1038/nrm1468</A>. PMID: <A href="https://pubmed.ncbi.nlm.nih.gov/15340378/" external>15340378</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials referenced are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis, or therapeutic use.
        </P>
      </Prose>
    ),
  }),
};

const batchTesting: GuideContent = {
  slug: "how-batch-testing-works-batch-numbers-and-coas",
  title: "Batch Numbers and COAs: How Batch Testing Works",
  description: "What a batch or lot number means, how batch testing and release documents work in general, and what a certificate of analysis should contain.",
  categoryLabel: "Research Guides",
  categoryPath: "/research-hub/guides",
  datePublished: PUBLISHED,
  dateModified: PUBLISHED,
  noReviewer: true,
  buildLayout: () => ({
    ...base,
    hero: hero("METHODS GUIDE", "How Batch Testing Works: Batch Numbers and Certificates of Analysis", "What a batch is, how batch testing generates a certificate of analysis, and how to check that a report belongs to the material on your bench."),
    quickAnswer: (
      <QuickAnswer>
        A batch is a defined quantity of material made in one process so that it is expected to be uniform within set limits. A batch number is the unique identifier that links the material to its production and distribution history. Batch testing means analysing samples from a batch against a specification and recording the results in a certificate of analysis (COA). A COA describes that batch only. This page explains the concepts in general terms for in-vitro laboratory research use only. It does not describe how any particular supplier's batches are tested.
      </QuickAnswer>
    ),
    mainContent: (
      <Prose>
        <H2>Key facts</H2>
        <UL>
          <li>Batch (or lot): a specific quantity produced so that it is expected to be homogeneous within specified limits</li>
          <li>Batch number: a unique combination of numbers, letters or symbols that identifies the batch</li>
          <li>COA: a batch-specific document that lists the tests performed, the acceptance limits and the results</li>
          <li>A COA for one batch says nothing about any other batch</li>
        </UL>
        <P>
          The definitions of batch and batch number follow the ICH Q7 glossary [1].
        </P>
        <H2>What a batch is</H2>
        <P>
          In the ICH Q7 good manufacturing practice guideline, a batch is a specific quantity of material produced in a process or series of processes so that it is expected to be uniform within specified limits [1]. A batch number must identify the batch and allow its production and distribution history to be traced [1].
        </P>
        <P>
          For lyophilised peptides, one synthesis may later be divided into several filling or packaging runs. A supplier may therefore keep more than one number. A clear document says which number it refers to, and it should match the number printed on the vial label.
        </P>
        <H2>How batch testing works</H2>
        <OL>
          <li><strong>A specification is set.</strong> It lists the tests, the methods and the acceptance limits for the material.</li>
          <li><strong>Samples are taken</strong> from the batch.</li>
          <li><strong>Tests are run.</strong> For peptides these typically include chromatographic purity and a mass-based identity check. See <A href="/research-hub/guides/what-is-hplc-purity-analysis">What Is HPLC Purity Analysis?</A> and <A href="/research-hub/guides/mass-spectrometry-peptide-identity">Mass Spectrometry for Peptide Identity</A>. Other tests, such as water content or endotoxin, appear only if they were requested.</li>
          <li><strong>Results are compared with the limits</strong> and recorded.</li>
          <li><strong>A document is issued.</strong> That document is the COA.</li>
        </OL>
        <P>
          Because the results depend on the method, the quality of the method matters. ICH Q2(R2) describes what it means for an analytical procedure to be validated [2].
        </P>
        <H2>What a COA should contain</H2>
        <P>
          ICH Q7, section 11.4, sets out expectations for certificates of analysis for active substances. It says that a certificate should give [1]:
        </P>
        <UL>
          <li>the name of the material, with its grade where relevant, the batch number and the release date;</li>
          <li>the expiry date or retest date, where one applies;</li>
          <li>each test performed, with its acceptance limits and the numerical results where results are numerical;</li>
          <li>a date and a signature from authorised quality personnel;</li>
          <li>the name, address and telephone number of the original manufacturer.</li>
        </UL>
        <P>
          It also says that if a certificate is reissued by a repacker, agent or broker, it should show the laboratory that performed the analysis and refer to the original manufacturer and the original batch certificate [1]. Research-grade suppliers are not bound by that guideline, but it is a useful reference for what a well-formed report looks like.
        </P>
        <H2>Who did the testing?</H2>
        <P>
          A COA may come from the manufacturer's own laboratory or from a separate laboratory. Either can be legitimate, but they are different things, and a report should say which it is. Accreditation bodies use ISO/IEC 17025 as the standard for judging a laboratory's competence [3]. If a laboratory claims accreditation, the accreditation body can confirm what it covers.
        </P>
        <H2>Matching a report to your material</H2>
        <OL>
          <li>Read the batch number on the vial label.</li>
          <li>Find the same number on the report. A different number means the report does not describe that material.</li>
          <li>Check the date, the compound name and the client named on the report.</li>
          <li>Check the methods listed against the questions you need answered.</li>
          <li>Store the report with your experimental records, with the batch number noted next to each use.</li>
        </OL>
        <P>
          If a report cannot be matched on batch number, treat the material's properties as undocumented and ask the supplier to explain the gap.
        </P>
        <H2>Limits of a COA</H2>
        <UL>
          <li>It describes samples from the batch at the time of testing.</li>
          <li>It does not describe storage, handling or time since then. See the <A href="/research-hub/guides/laboratory-storage-guide">Laboratory Storage Guide</A>.</li>
          <li>It only covers the tests listed. A missing test means the report makes no statement on that property.</li>
          <li>Its numbers are method-specific, and different methods can give different values.</li>
        </UL>
        <P>
          For a field-by-field walk-through, see <A href="/research-hub/guides/how-to-read-a-coa">How to read a certificate of analysis</A>, <A href="/research-hub/guides/peptide-purity-testing-explained">Peptide purity testing explained</A> and the <A href="/research-hub/glossary/certificate-of-analysis">certificate of analysis glossary entry</A>.
        </P>
        <H2>What this page does not cover</H2>
        <P>
          This page is a general explanation. It makes no statement about how batches of any product on this site are tested, who tests them, or what their results are. It gives no dosing, health or veterinary information.
        </P>
        <H2>References</H2>
        <OL>
          <li>International Council for Harmonisation. ICH Q7 Good manufacturing practice guide for active pharmaceutical ingredients: glossary (batch; batch number) and section 11.4 Certificates of Analysis. <A href="https://database.ich.org/sites/default/files/Q7%20Guideline.pdf" external>ICH Q7 guideline (PDF)</A>.</li>
          <li>International Council for Harmonisation. ICH Q2(R2) Validation of analytical procedures. Final version adopted 1 November 2023. <A href="https://database.ich.org/sites/default/files/ICH_Q2%28R2%29_Guideline_2023_1130.pdf" external>ICH Q2(R2) guideline (PDF)</A>.</li>
          <li>International Organization for Standardization. ISO/IEC 17025:2017 General requirements for the competence of testing and calibration laboratories. <A href="https://www.iso.org/standard/66912.html" external>ISO catalogue entry</A>.</li>
        </OL>
        <H2>Research use only</H2>
        <P>
          All materials referenced are supplied strictly for in-vitro laboratory research. Not for human or animal consumption, diagnosis, or therapeutic use.
        </P>
      </Prose>
    ),
  }),
};

export const labMethodGuideRegistry: readonly GuideContent[] = [bacteriostaticWater, hplcPurity, massSpec, batchTesting];
