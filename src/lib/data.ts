import "server-only";
import surgeonsFile from "@/data/surgeons.json";
import zipsFile from "@/data/zips.json";
import { milesBetween, totals, type Region, type Surgeon } from "./metrics";

const DATA = surgeonsFile as unknown as { meta: { years: string[]; surgeons: number; built: string }; surgeons: Surgeon[] };
const ZIPS = zipsFile as unknown as Record<string, [number, number, string, string]>;

export const META = DATA.meta;
export const SURGEONS = DATA.surgeons;
const BY_NPI = new Map(SURGEONS.map((s) => [s.n, s]));

export function getSurgeon(npi: string) {
  return BY_NPI.get(npi) ?? null;
}

export function zipInfo(zip: string) {
  const z = ZIPS[zip];
  return z ? { lat: z[0], lon: z[1], city: z[2], st: z[3] } : null;
}

export function searchByName(q: string, limit = 8) {
  const words = q.toLowerCase().replace(/^dr\.?\s+/, "").split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: { s: Surgeon; score: number }[] = [];
  for (const s of SURGEONS) {
    const first = s.f.toLowerCase(), last = s.l.toLowerCase();
    let score = 0, ok = true;
    for (const w of words) {
      if (last.startsWith(w)) score += 3;
      else if (first.startsWith(w)) score += 2;
      else if (last.includes(w) || first.includes(w)) score += 1;
      else { ok = false; break; }
    }
    if (ok) scored.push({ s, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.s.l.localeCompare(b.s.l))
    .slice(0, limit)
    .map(({ s }) => ({ npi: s.n, name: `Dr. ${s.f} ${s.l}`, cred: s.c, type: s.t, city: s.ci, st: s.st }));
}

export type NearbyRow = {
  npi: string; name: string; cred: string; type: string; miles: number;
  ratio: number | null; exact: boolean; decomp: number; fusion: number; total: number; fusionSuppressed: number;
  address: string; suite: string; city: string; st: string; zip: string; phone: string;
};

export function nearby(zip: string, radius: number, region: Region, threshold: number, showAll: boolean) {
  const origin = zipInfo(zip);
  if (!origin) return null;
  const latSpan = radius / 69;
  const rows: NearbyRow[] = [];
  let inRadius = 0;
  for (const s of SURGEONS) {
    if (Math.abs(s.la - origin.lat) > latSpan) continue; // cheap box filter before Haversine
    const miles = milesBetween([origin.lat, origin.lon], [s.la, s.lo]);
    if (miles > radius) continue;
    const t = totals(s, region);
    if (t.decomp === 0 && t.fusion === 0) continue;
    inRadius++;
    if (!showAll && (t.ratio === null || t.ratio < threshold)) continue;
    rows.push({
      npi: s.n, name: `Dr. ${s.f} ${s.l}`, cred: s.c, type: s.t, miles,
      ratio: t.ratio, exact: t.exact, decomp: t.decomp, fusion: t.fusion, total: t.total, fusionSuppressed: t.fusionSuppressed,
      address: s.a, suite: s.s, city: s.ci, st: s.st, zip: s.z, phone: s.p,
    });
  }
  rows.sort((a, b) => (b.ratio ?? -1) - (a.ratio ?? -1) || a.miles - b.miles);
  return { origin, rows, inRadius };
}
