// Laboratory concentration and dilution arithmetic for the peptide calculator page.
// Pure functions, no side effects, so they can be tested outside React.
// Scope: stock-solution concentration and diluent volume only.

export const MAX_INPUT = 1_000_000;

export type Parsed =
  | { ok: true; value: number }
  | { ok: false; empty: boolean; message: string };

/** Parse a non-negative decimal typed by the user. Rejects negatives, text, exponents and absurd sizes. */
export function parseInput(raw: string, opts: { allowZero?: boolean } = {}): Parsed {
  const s = raw.trim();
  if (s === "") return { ok: false, empty: true, message: "" };
  if (/^-/.test(s)) return { ok: false, empty: false, message: "Enter a positive number. Negative values are not valid." };
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, empty: false, message: "Enter a number using digits and an optional decimal point, e.g. 2.5." };
  const value = Number(s);
  if (!Number.isFinite(value)) return { ok: false, empty: false, message: "Enter a valid number." };
  if (value === 0 && !opts.allowZero) return { ok: false, empty: false, message: "Enter a value greater than zero." };
  if (value > MAX_INPUT) return { ok: false, empty: false, message: "That value is too large. Enter a number up to 1,000,000." };
  return { ok: true, value };
}

/** Remove binary floating-point noise (0.30000000000000004 -> 0.3). */
const clean = (n: number) => Number(n.toPrecision(12));

export const mgToMcg = (mg: number) => clean(mg * 1000);
export const mcgToMg = (mcg: number) => clean(mcg / 1000);

/** Diluent volume (mL) = vial content (mg) / target concentration (mg/mL). */
export function diluentVolumeMl(vialMg: number, targetMgPerMl: number): number {
  if (!(targetMgPerMl > 0)) throw new RangeError("Target concentration must be greater than zero.");
  return clean(vialMg / targetMgPerMl);
}

/** Concentration (mg/mL) = vial content (mg) / diluent volume (mL). */
export function concentrationMgPerMl(vialMg: number, volumeMl: number): number {
  if (!(volumeMl > 0)) throw new RangeError("Diluent volume must be greater than zero.");
  return clean(vialMg / volumeMl);
}

/** Mass (mg) contained in a measured aliquot volume of a stock solution. */
export const aliquotMassMg = (concMgPerMl: number, aliquotMl: number) => clean(concMgPerMl * aliquotMl);

const nf = (opts: Intl.NumberFormatOptions) => new Intl.NumberFormat("en-GB", opts);
const F_HUGE = nf({ maximumFractionDigits: 0 });
const F_LARGE = nf({ maximumFractionDigits: 1 });
const F_MID = nf({ maximumFractionDigits: 2 });
const F_SMALL = nf({ maximumFractionDigits: 3 });
const F_TINY = nf({ maximumSignificantDigits: 4 });

/** Display rounding: about 4 significant figures, with thousands separators and no trailing zeros. */
export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "–";
  const a = Math.abs(n);
  if (a === 0) return "0";
  if (a >= 1000) return F_HUGE.format(n);
  if (a >= 100) return F_LARGE.format(n);
  if (a >= 10) return F_MID.format(n);
  if (a >= 1) return F_SMALL.format(n);
  return F_TINY.format(n);
}

/** Plain (no separators) rounded string for writing a converted value back into an input. */
export function formatPlain(n: number): string {
  if (!Number.isFinite(n)) return "";
  return String(Number(n.toPrecision(8)));
}

export const VIAL_SIZES_MG = [2, 5, 10, 15, 20, 30] as const;
export const DILUENT_VOLUMES_ML = [1, 2, 3, 5] as const;

/** Reference table rows: concentration (mg/mL) for each vial size and diluent volume. */
export function referenceTable(vials: readonly number[] = VIAL_SIZES_MG, volumes: readonly number[] = DILUENT_VOLUMES_ML) {
  return vials.map((mg) => ({ mg, cells: volumes.map((ml) => ({ ml, mgPerMl: concentrationMgPerMl(mg, ml) })) }));
}
