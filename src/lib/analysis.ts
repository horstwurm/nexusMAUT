// Kundenanalyse: how the customers of a selection are spread over the other attributes –
// pure helpers that turn values into bar chart buckets (tested).
import type { PositionValue } from "./positions";
import type { AttributeType } from "./typeAttributes";

export type Bucket = { label: string; count: number };
export type Distribution = {
  id: string;
  title: string;
  /** e.g. «Mehrfachnennung möglich» */
  note?: string;
  /** what the shares refer to when it isn't the selected customers, e.g. the positions of a type */
  base?: { count: number; unit: "Positionen" | "Transaktionen" | "Zeilen"; label: string };
  /** a position type's attributes are grouped under the type */
  group?: string;
  /** why there is no chart, e.g. a text whose values are nearly all different (numbers, IBANs) */
  skipped?: string;
  buckets: Bucket[];
};
/** POST /api/analysis → */
export type AnalysisResult = { count: number; total: number; distributions: Distribution[] };

export const EMPTY_LABEL = "(leer)";
const OTHERS_LABEL = "Andere";
const MAX_TEXT_BUCKETS = 8;
export const AGE_BANDS: [number, number | null][] = [[0, 24], [25, 34], [35, 44], [45, 54], [55, 64], [65, null]];

const ageLabel = ([from, to]: [number, number | null]) => (from === 0 ? `bis ${to}` : to === null ? `${from}+` : `${from}–${to}`);

/** Ages in the fixed bands bis 24 · 25–34 · … · 65+. */
export function ageBuckets(ages: number[]): Bucket[] {
  return AGE_BANDS.map((band) => ({ label: ageLabel(band), count: ages.filter((a) => a >= band[0] && (band[1] === null || a <= band[1])).length }));
}

const fmtNum = (n: number) => (Number.isInteger(n) ? n : Math.round(n * 100) / 100).toLocaleString("de-CH");

/** Five equal ranges from the smallest to the largest number. */
function numberBuckets(nums: number[]): Bucket[] {
  if (!nums.length) return [];
  const min = Math.min(...nums), max = Math.max(...nums);
  if (min === max) return [{ label: fmtNum(min), count: nums.length }];
  const step = (max - min) / 5;
  // range limits rounded to the step's size (whole numbers from a step of 10) – short labels
  const digits = step >= 10 ? 0 : step >= 1 ? 1 : 2;
  const lim = (n: number) => Number(n.toFixed(digits)).toLocaleString("de-CH");
  const out: Bucket[] = [];
  for (let i = 0; i < 5; i++) {
    const from = min + i * step, to = i === 4 ? max : min + (i + 1) * step;
    out.push({ label: `${lim(from)} – ${lim(to)}`, count: nums.filter((n) => n >= from && (i === 4 ? n <= to : n < to)).length });
  }
  return out;
}

/** Text values that are nearly all different (≥ 80 % distinct, at least 5) – an identifier, not worth a chart. */
export function mostlyUnique(values: (PositionValue | null | undefined)[]): boolean {
  const filled = values.filter((v) => v !== null && v !== undefined && v !== "").map(String);
  return filled.length >= 5 && new Set(filled).size >= 0.8 * filled.length;
}
export const UNIQUE_NOTE = "lauter verschiedene Werte (z.B. Nummern) – keine Verteilung";

/** A distribution of one attribute – or, for a text attribute with nearly only different values, none (`skipped`). */
export function attributeDistribution(
  id: string,
  title: string,
  values: (PositionValue | null | undefined)[],
  type: AttributeType,
  options: string[] = [],
): Distribution {
  if (type === "alpha" && mostlyUnique(values)) return { id, title, buckets: [], skipped: UNIQUE_NOTE };
  return { id, title, buckets: attributeBuckets(values, type, options) };
}

/**
 * The buckets of one attribute's values (one per customer, undefined / "" = empty):
 * list → its options in order, Ja/Nein → Ja · Nein, number → 5 ranges, date → per year,
 * text → the 8 most frequent values and «Andere». Empty values last as «(leer)» (only when there are some).
 */
export function attributeBuckets(values: (PositionValue | null | undefined)[], type: AttributeType, options: string[] = []): Bucket[] {
  const filled = values.filter((v): v is PositionValue => v !== null && v !== undefined && v !== "");
  const empty = values.length - filled.length;
  let buckets: Bucket[];
  if (type === "list") {
    const known = options.map((o) => ({ label: o, count: filled.filter((v) => String(v) === o).length }));
    const other = filled.filter((v) => !options.includes(String(v))).length;
    buckets = other ? [...known, { label: OTHERS_LABEL, count: other }] : known;
  } else if (type === "bool") {
    buckets = [
      { label: "Ja", count: filled.filter((v) => v === true).length },
      { label: "Nein", count: filled.filter((v) => v === false).length },
    ];
  } else if (type === "num") {
    buckets = numberBuckets(filled.filter((v): v is number => typeof v === "number"));
  } else if (type === "date") {
    const years = new Map<string, number>();
    for (const v of filled) years.set(String(v).slice(0, 4), (years.get(String(v).slice(0, 4)) ?? 0) + 1);
    buckets = [...years].sort(([a], [b]) => a.localeCompare(b)).map(([label, count]) => ({ label, count }));
  } else {
    const counts = new Map<string, number>();
    for (const v of filled) counts.set(String(v), (counts.get(String(v)) ?? 0) + 1);
    const sorted = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de")).map(([label, count]) => ({ label, count }));
    const rest = sorted.slice(MAX_TEXT_BUCKETS).reduce((n, b) => n + b.count, 0);
    buckets = rest ? [...sorted.slice(0, MAX_TEXT_BUCKETS), { label: OTHERS_LABEL, count: rest }] : sorted;
  }
  return empty ? [...buckets, { label: EMPTY_LABEL, count: empty }] : buckets;
}
