"use client";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { createFileRoute, Link } from "@/shims/router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResearchUseNotice } from "@/components/research-use-notice";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { seo, webPageLd } from "@/lib/seo";
import {
  parseInput,
  mgToMcg,
  mcgToMg,
  diluentVolumeMl,
  concentrationMgPerMl,
  aliquotMassMg,
  formatNumber,
  formatPlain,
  referenceTable,
  VIAL_SIZES_MG,
  DILUENT_VOLUMES_ML,
} from "@/lib/peptide-calc";

const PATH = "/research-hub/tools/peptide-calculator";
// PENDING OWNER APPROVAL: title and meta description. Deploy script substitutes the approved values.
const PAGE_TITLE = "Peptide Calculator UK (Lab Use) — Oxford Research Peptides";
const PAGE_DESCRIPTION =
  "Peptide reconstitution calculator for UK labs: convert mg to mcg, find diluent volume and stock concentration. For in-vitro laboratory research use only.";

const inputClass =
  "w-full min-h-11 border border-navy-deep/25 bg-white px-3 py-2 text-base text-navy-deep placeholder:text-navy-deep/40 focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-1 aria-[invalid=true]:border-red-700";
const linkClass = "underline underline-offset-2 hover:text-gold focus-visible:text-gold";

function Field({
  label,
  unit,
  value,
  onChange,
  error,
  hint,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
}) {
  const id = useId();
  const describedBy = [error ? `${id}-err` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold tracking-wide text-navy-deep">
        {label} <span className="font-normal text-navy-deep/60">({unit})</span>
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={inputClass}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-navy-deep/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function Card({
  n,
  title,
  intro,
  children,
  onClear,
}: {
  n: number;
  title: string;
  intro: string;
  children: ReactNode;
  onClear?: () => void;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="min-w-0 border border-navy-deep/10 bg-white p-5 md:p-6">
      <div className="mb-1 flex items-start justify-between gap-3">
        <div className="text-[11px] font-bold tracking-[0.3em] text-gold">CALCULATOR {n}</div>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="min-h-8 px-1 text-[11px] font-bold tracking-widest text-navy-deep/60 hover:text-gold focus-visible:text-gold focus-visible:outline-2 focus-visible:outline-gold"
          >
            CLEAR
          </button>
        )}
      </div>
      <h2 id={id} className="font-display text-2xl font-medium">
        {title}
      </h2>
      <p className="mt-1 mb-5 text-sm leading-relaxed text-navy-deep/70">{intro}</p>
      {children}
    </section>
  );
}

function Result({ children, placeholder }: { children?: ReactNode; placeholder: string }) {
  return (
    <div role="status" aria-live="polite" className="mt-5 bg-navy-deep p-4 text-bone">
      {children ? (
        children
      ) : (
        <p className="text-sm text-bone/70">{placeholder}</p>
      )}
    </div>
  );
}

function Figure({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-1.5 first:pt-0 last:pb-0 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-white/10">
      <span className="text-[11px] font-bold tracking-widest text-gold">{label}</span>
      <span className="text-2xl font-semibold tabular-nums">
        {value} <span className="text-sm font-normal text-bone/70">{unit}</span>
      </span>
    </div>
  );
}

/** Parse a field and return either the number or an error string (empty fields show no error). */
function read(raw: string, allowZero = false) {
  const p = parseInput(raw, { allowZero });
  if (p.ok) return { value: p.value, error: undefined as string | undefined };
  return { value: undefined as number | undefined, error: p.empty ? undefined : p.message };
}

function Converter() {
  const [mg, setMg] = useState("5");
  const [mcg, setMcg] = useState("5000");
  const rMg = read(mg, true);
  const rMcg = read(mcg, true);
  return (
    <Card
      n={1}
      title="mg ↔ mcg converter"
      intro="Type in either box. The other updates automatically (1 mg = 1,000 mcg)."
      onClear={() => {
        setMg("");
        setMcg("");
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Milligrams"
          unit="mg"
          value={mg}
          error={rMg.error}
          onChange={(v) => {
            setMg(v);
            const p = parseInput(v, { allowZero: true });
            setMcg(p.ok ? formatPlain(mgToMcg(p.value)) : "");
          }}
        />
        <Field
          label="Micrograms"
          unit="mcg"
          value={mcg}
          error={rMcg.error}
          onChange={(v) => {
            setMcg(v);
            const p = parseInput(v, { allowZero: true });
            setMg(p.ok ? formatPlain(mcgToMg(p.value)) : "");
          }}
        />
      </div>
      <Result placeholder="Enter a mass in mg or mcg to convert it.">
        {rMg.value !== undefined && rMcg.value !== undefined ? (
          <p className="text-sm">
            <span className="text-xl font-semibold tabular-nums">{formatNumber(rMg.value)} mg</span>{" "}
            <span className="text-bone/70">=</span>{" "}
            <span className="text-xl font-semibold tabular-nums">{formatNumber(rMcg.value)} mcg</span>
          </p>
        ) : undefined}
      </Result>
      <p className="mt-3 text-xs text-navy-deep/60">
        1 mg = 1,000 mcg, so mcg = mg × 1,000 and mg = mcg ÷ 1,000. Use a full stop as the decimal point.
      </p>
    </Card>
  );
}

function WaterVolume() {
  const [vial, setVial] = useState("10");
  const [target, setTarget] = useState("2");
  const rVial = read(vial);
  const rTarget = read(target);
  const ready = rVial.value !== undefined && rTarget.value !== undefined;
  const ml = ready ? diluentVolumeMl(rVial.value!, rTarget.value!) : undefined;
  return (
    <Card
      n={2}
      title="Diluent volume for a target concentration"
      intro="How much diluent to add to a vial to make a stock solution at the concentration you want."
      onClear={() => {
        setVial("");
        setTarget("");
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Vial content" unit="mg" value={vial} onChange={setVial} error={rVial.error} />
        <Field label="Target concentration" unit="mg/mL" value={target} onChange={setTarget} error={rTarget.error} />
      </div>
      <Result placeholder="Enter the vial content and the target concentration.">
        {ml !== undefined ? (
          <>
            <Figure label="DILUENT VOLUME" value={formatNumber(ml)} unit="mL" />
            <Figure label="SAME VOLUME IN µL" value={formatNumber(ml * 1000)} unit="µL" />
          </>
        ) : undefined}
      </Result>
      <p className="mt-3 text-xs text-navy-deep/60">Volume (mL) = vial content (mg) ÷ target concentration (mg/mL).</p>
    </Card>
  );
}

function ResultingConcentration() {
  const [vial, setVial] = useState("10");
  const [vol, setVol] = useState("2");
  const [aliquot, setAliquot] = useState("0.2");
  const rVial = read(vial);
  const rVol = read(vol);
  const rAliq = read(aliquot);
  const ready = rVial.value !== undefined && rVol.value !== undefined;
  const conc = ready ? concentrationMgPerMl(rVial.value!, rVol.value!) : undefined;
  const aliqTooBig = ready && rAliq.value !== undefined && rAliq.value > rVol.value!;
  const aliqError = rAliq.error ?? (aliqTooBig ? "The aliquot volume cannot be larger than the total volume of stock solution." : undefined);
  const aliqMg = conc !== undefined && rAliq.value !== undefined && !aliqTooBig ? aliquotMassMg(conc, rAliq.value) : undefined;
  return (
    <Card
      n={3}
      title="Resulting stock concentration"
      intro="Work out the concentration after adding bacteriostatic water (or another diluent) to a vial. Optionally, see the mass held in an aliquot."
      onClear={() => {
        setVial("");
        setVol("");
        setAliquot("");
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Vial content" unit="mg" value={vial} onChange={setVial} error={rVial.error} />
        <Field label="Bacteriostatic water added" unit="mL" value={vol} onChange={setVol} error={rVol.error} />
        <div className="sm:col-span-2">
          <Field
            label="Aliquot volume (optional)"
            unit="mL"
            value={aliquot}
            onChange={setAliquot}
            error={aliqError}
            hint="A measured portion of the stock solution, e.g. for one in-vitro assay run."
          />
        </div>
      </div>
      <Result placeholder="Enter the vial content and the volume of water added.">
        {conc !== undefined ? (
          <>
            <Figure label="CONCENTRATION" value={formatNumber(conc)} unit="mg/mL" />
            <Figure label="CONCENTRATION" value={formatNumber(mgToMcg(conc))} unit="mcg/mL" />
            {aliqMg !== undefined && (
              <Figure label="MASS IN ALIQUOT" value={`${formatNumber(aliqMg)} mg`} unit={`(${formatNumber(mgToMcg(aliqMg))} mcg)`} />
            )}
          </>
        ) : undefined}
      </Result>
      <p className="mt-3 text-xs text-navy-deep/60">
        Concentration (mg/mL) = vial content (mg) ÷ volume added (mL). The volume of the lyophilised solid itself is
        assumed to be negligible.
      </p>
    </Card>
  );
}

function ReferenceTable() {
  const rows = referenceTable();
  return (
    <section aria-labelledby="ref-table-h" className="min-w-0 border border-navy-deep/10 bg-white p-5 md:p-6">
      <div className="text-[11px] font-bold tracking-[0.3em] text-gold">CALCULATOR 4</div>
      <h2 id="ref-table-h" className="font-display text-2xl font-medium">
        Reconstitution reference table
      </h2>
      <p className="mt-1 mb-5 text-sm leading-relaxed text-navy-deep/70">
        Stock concentration in <strong>mg/mL</strong> for common vial sizes and diluent volumes. Multiply by 1,000 for
        mcg/mL.
      </p>
      <div className="-mx-1 overflow-x-auto px-1" tabIndex={0} role="region" aria-labelledby="ref-table-h">
        <table className="w-full min-w-[420px] border-collapse text-left text-sm">
          <caption className="sr-only">
            Concentration in mg/mL by vial content (rows) and volume of diluent added (columns)
          </caption>
          <thead>
            <tr className="bg-navy-deep text-bone">
              <th scope="col" className="px-3 py-2.5 text-[11px] font-bold tracking-widest">
                VIAL (mg) ↓ / DILUENT (mL) →
              </th>
              {DILUENT_VOLUMES_ML.map((ml) => (
                <th key={ml} scope="col" className="px-3 py-2.5 text-right text-[11px] font-bold tracking-widest">
                  {ml} mL
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.mg} className={i % 2 === 0 ? "bg-bone" : "bg-white"}>
                <th scope="row" className="border-t border-navy-deep/10 px-3 py-2.5 font-semibold">
                  {r.mg} mg
                </th>
                {r.cells.map((c) => (
                  <td key={c.ml} className="border-t border-navy-deep/10 px-3 py-2.5 text-right tabular-nums">
                    {formatNumber(c.mgPerMl)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-navy-deep/60">
        Values are rounded for display. Example: a {VIAL_SIZES_MG[2]} mg vial in 2 mL gives 5 mg/mL.
      </p>
    </section>
  );
}

function Page() {
  return (
    <div className="min-h-screen bg-bone text-navy-deep">
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Research Hub", to: "/research-hub" }, { label: "Peptide Calculator" }]} />
      <main id="main-content">
        <section className="bg-navy-deep py-14 text-bone">
          <div className="container-x max-w-4xl">
            <div className="mb-3 text-[11px] font-bold tracking-[0.3em] text-gold">LABORATORY TOOL</div>
            <h1 className="mb-4 font-display text-4xl font-medium md:text-5xl">Laboratory Peptide Calculator</h1>
            <p className="max-w-2xl leading-relaxed text-bone/75">
              A peptide reconstitution calculator for UK laboratories. Convert mg and mcg, work out the diluent volume for
              a target stock concentration, and check the resulting concentration after adding bacteriostatic water. All
              calculations run in your browser and nothing is stored.
            </p>
          </div>
        </section>

        <section className="py-10">
          <div className="container-x max-w-6xl">
            <p
              role="note"
              className="mb-8 border-l-4 border-gold bg-white px-4 py-3 text-sm leading-relaxed text-navy-deep/80"
            >
              <strong className="text-navy-deep">For in-vitro laboratory research use only.</strong> This tool performs
              concentration and dilution arithmetic for laboratory stock solutions only. Not for human or animal
              consumption.
            </p>

            <div className="grid gap-6 lg:grid-cols-2">
              <Converter />
              <WaterVolume />
              <ResultingConcentration />
              <ReferenceTable />
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <section aria-labelledby="worked-h" className="border border-navy-deep/10 bg-white p-5 md:p-6">
                <div className="text-[11px] font-bold tracking-[0.3em] text-gold">WORKED EXAMPLE</div>
                <h2 id="worked-h" className="mb-3 font-display text-2xl font-medium">
                  10 mg vial, 2 mL of bacteriostatic water
                </h2>
                <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy-deep/80">
                  <li>
                    Concentration = 10 mg ÷ 2 mL = <strong>5 mg/mL</strong>.
                  </li>
                  <li>
                    Convert to mcg/mL: 5 mg/mL × 1,000 = <strong>5,000 mcg/mL</strong>.
                  </li>
                  <li>
                    A 0.2 mL aliquot of this stock solution holds 5 mg/mL × 0.2 mL = <strong>1 mg</strong> (1,000 mcg).
                  </li>
                  <li>
                    Working backwards: to make a 2 mg/mL stock from the same 10 mg vial, the diluent volume is 10 mg ÷ 2
                    mg/mL = <strong>5 mL</strong>.
                  </li>
                </ol>
              </section>

              <section aria-labelledby="notes-h" className="border border-navy-deep/10 bg-white p-5 md:p-6">
                <div className="text-[11px] font-bold tracking-[0.3em] text-gold">GOOD PRACTICE</div>
                <h2 id="notes-h" className="mb-3 font-display text-2xl font-medium">
                  Before you calculate
                </h2>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-navy-deep/80">
                  <li>
                    Use the net peptide content from the certificate of analysis where it is given, rather than the gross
                    vial mass.
                  </li>
                  <li>Record the final concentration, date and batch on every stock solution and aliquot.</li>
                  <li>
                    Results are rounded for display. Check critical calculations independently and follow your own
                    laboratory SOPs.
                  </li>
                </ul>
                <h3 className="mt-6 mb-2 text-[11px] font-bold tracking-[0.3em] text-gold">RELATED</h3>
                <ul className="space-y-2 text-sm text-navy-deep/80">
                  <li>
                    <Link to="/research-hub/guides/laboratory-reconstitution-guide" className={linkClass}>
                      Laboratory Reconstitution Guide
                    </Link>{" "}
                    — the step-by-step aseptic procedure.
                  </li>
                  <li>
                    <Link to="/research-hub/guides/laboratory-storage-guide" className={linkClass}>
                      Laboratory Storage Guide
                    </Link>{" "}
                    — storing lyophilised peptides and stock solutions.
                  </li>
                  <li>
                    <Link to="/products/bacteriostatic-water" className={linkClass}>
                      Bacteriostatic Water
                    </Link>{" "}
                    — laboratory diluent for reconstituting lyophilised peptides.
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </section>
      </main>
      <ResearchUseNotice />
      <SiteFooter />
    </div>
  );
}

export const Route = createFileRoute("/research-hub/tools/peptide-calculator")({
  head: () =>
    seo({
      path: PATH,
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      jsonLd: [webPageLd(PATH, "Laboratory Peptide Calculator", PAGE_DESCRIPTION)],
    }),
  component: Page,
});
