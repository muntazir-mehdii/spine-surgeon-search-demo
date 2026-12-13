export type Pair = [number | null, number | null]; // [decompression-only, including fusion]; null = CMS suppressed (<11)
export type YearRow = { L: Pair; C: Pair };
export type Surgeon = {
  n: string; f: string; l: string; c: string; t: string;
  a: string; s: string; ci: string; st: string; z: string; p: string;
  la: number; lo: number;
  y: Record<string, YearRow>;
  k: Record<string, Record<string, number>>;
};
export type Region = "L" | "C";
export const REGION_NAME: Record<Region, string> = { L: "Lumbar", C: "Cervical" };
export const SUPPRESSED = 10; // CMS hides 1 to 10, so a hidden count is at most 10

export type Totals = {
  decomp: number; fusion: number; total: number;
  decompSuppressed: number; fusionSuppressed: number;
  ratio: number | null; // lowest value the true ratio can be
  exact: boolean;       // false when any year was suppressed
};

export function totals(s: Surgeon, region: Region, years?: string[]): Totals {
  let decomp = 0, fusion = 0, ds = 0, fs = 0;
  for (const [y, row] of Object.entries(s.y)) {
    if (years && !years.includes(y)) continue;
    const [d, f] = row[region];
    if (d === null) ds++; else decomp += d;
    if (f === null) fs++; else fusion += f;
  }
  const denom = fusion + SUPPRESSED * fs;
  const ratio = denom === 0 ? null : decomp / denom;
  return { decomp, fusion, total: decomp + fusion, decompSuppressed: ds, fusionSuppressed: fs, ratio, exact: ds === 0 && fs === 0 };
}

export function fmtRatio(t: Totals) {
  if (t.decomp === 0 && t.fusion > 0) return t.decompSuppressed ? `≤ ${((SUPPRESSED * t.decompSuppressed) / t.fusion).toFixed(1)}` : "0.0";
  if (t.ratio === null || t.decomp === 0) return "—";
  return `${t.exact ? "" : "≥ "}${t.ratio.toFixed(1)}`;
}

export function fmtCount(n: number | null) {
  return n === null ? "<11" : n.toLocaleString("en-US");
}

export function fmtPhone(p: string) {
  const d = p.replace(/\D/g, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p;
}

export function fullName(s: Surgeon) {
  return `Dr. ${s.f} ${s.l}`;
}

export function milesBetween(a: [number, number], b: [number, number]) {
  const R = 3958.8, toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]), dLon = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const RADII = [10, 25, 50, 100, 300] as const;
export const DEFAULT_THRESHOLD = 3.0;

export function yearsLabel(years: string[]) {
  const y = [...years].sort();
  return y.length === 1 ? y[0] : `${y[0]}–${y[y.length - 1]}`;
}
