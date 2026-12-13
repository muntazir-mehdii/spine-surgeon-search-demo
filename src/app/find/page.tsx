import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import ZipSearch from "@/components/ZipSearch";
import RatioBar from "@/components/RatioBar";
import PrintButton from "@/components/PrintButton";
import { META, nearby } from "@/lib/data";
import { DEFAULT_THRESHOLD, RADII, REGION_NAME, fmtPhone, yearsLabel, type Region } from "@/lib/metrics";

export const metadata: Metadata = { title: "Find motion-preserving surgeons near you" };

export default async function FindPage(props: PageProps<"/find">) {
  const sp = await props.searchParams;
  const zip = typeof sp.zip === "string" ? sp.zip : "";
  const radius = RADII.includes(Number(sp.radius) as (typeof RADII)[number]) ? Number(sp.radius) : 50;
  const region: Region = sp.region === "C" ? "C" : "L";
  const showAll = sp.all === "1";
  const jar = await cookies();
  const saved = Number(jar.get(`gse-threshold-${region}`)?.value);
  const threshold = Number.isFinite(saved) && saved > 0 ? saved : region === "L" ? DEFAULT_THRESHOLD : 1.0;

  const result = /^\d{5}$/.test(zip) ? nearby(zip, radius, region, threshold, showAll) : null;
  const regionName = REGION_NAME[region].toLowerCase();
  const qs = (o: Record<string, string>) => new URLSearchParams({ zip, radius: String(radius), region, ...o }).toString();

  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-5 pt-6 sm:pt-10">
      <div className="no-print">
        <nav aria-label="Breadcrumb" className="text-[.95rem] text-muted"><Link href="/" className="text-muted">Home</Link> / Find surgeons near me</nav>
        <h1 className="mt-3 text-[1.85rem] sm:text-[2.8rem] font-semibold">Find motion-preserving surgeons near you</h1>
        {result ? (
          <>
            <details className="md:hidden mt-6 card group">
              <summary className="list-none cursor-pointer p-4 flex items-center justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-[.82rem] text-muted font-semibold">Your search</span>
                  <span className="block font-bold truncate tnum">{zip} · {radius} miles · {REGION_NAME[region]}</span>
                </span>
                <span className="shrink-0 group-open:hidden"><span className="btn btn-line btn-sm">Change</span></span>
                <span className="shrink-0 hidden group-open:block"><span className="btn btn-line btn-sm">Close</span></span>
              </summary>
              <div className="px-4 pb-5 pt-1">
                <ZipSearch key={`m-${zip}-${radius}-${region}`} initialZip={zip} initialRadius={radius} initialRegion={region} />
              </div>
            </details>
            <div className="hidden md:block mt-8 card p-6 sm:p-7">
              <ZipSearch key={`${zip}-${radius}-${region}`} initialZip={zip} initialRadius={radius} initialRegion={region} layout="wide" />
            </div>
          </>
        ) : (
          <div className="mt-6 sm:mt-8 card p-4 sm:p-7">
            <ZipSearch key={`${zip}-${radius}-${region}`} initialZip={zip} initialRadius={radius} initialRegion={region} layout="wide" />
          </div>
        )}
      </div>

      {!zip && (
        <div className="mt-10 rounded-2xl border-2 border-dashed border-line p-10 text-center">
          <p className="font-serif text-[1.6rem] font-semibold">Start with your ZIP code</p>
          <p className="mt-2 text-muted">Try 33101 (Miami), 10021 (New York) or 60611 (Chicago).</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {["33101", "10021", "60611", "85004"].map((z) => (
              <Link key={z} href={`/find?zip=${z}&radius=50&region=L`} className="btn btn-line btn-sm tnum">{z}</Link>
            ))}
          </div>
        </div>
      )}

      {zip && !result && (
        <div role="alert" className="mt-10 rounded-2xl bg-warn-soft text-warn p-6 font-semibold">
          We could not find ZIP code {zip}. Check the five digits and search again.
        </div>
      )}

      {result && (
        <section aria-labelledby="results-title" className="mt-10">
          <div className="print-only mb-4">
            <p className="font-serif text-[18pt] font-semibold">GlobalSpineEvidence.org</p>
            <p>Printed {new Date().toLocaleDateString("en-US", { dateStyle: "long" })}. Medicare data {yearsLabel(META.years)}.</p>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="results-title" className="text-[1.45rem] sm:text-[2rem] font-semibold" aria-live="polite">
                {result.rows.length} {result.rows.length === 1 ? "surgeon" : "surgeons"} within {radius} miles of {zip}
              </h2>
              <p className="mt-1.5 text-muted text-[1.05rem]">
                {result.origin.city}, {result.origin.st} · {REGION_NAME[region]} spine ·{" "}
                {showAll ? "all surgeons, highest ratio first" : <>ratio of <b className="text-ink">{threshold.toFixed(1)} or higher</b>, highest first</>}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-3 no-print w-full sm:w-auto">
              {showAll
                ? <Link href={`/find?${qs({})}`} className="btn btn-line !px-3 text-[.92rem] sm:text-[1.02rem]">Only {threshold.toFixed(1)}+</Link>
                : <Link href={`/find?${qs({ all: "1" })}`} className="btn btn-line !px-3 text-[.92rem] sm:text-[1.02rem]">Show all {result.inRadius}<span className="hidden sm:inline">&nbsp;in range</span></Link>}
              <PrintButton />
            </div>
          </div>

          {result.rows.length === 0 ? (
            <div className="mt-8 rounded-2xl border-2 border-dashed border-line p-10">
              <p className="font-serif text-[1.5rem] font-semibold">No surgeon within {radius} miles meets the {threshold.toFixed(1)} ratio.</p>
              <p className="mt-2 text-muted">{result.inRadius} {regionName} surgeons are in range. Widen the distance, or show them all.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {RADII.filter((r) => r > radius).slice(0, 2).map((r) => (
                  <Link key={r} href={`/find?${new URLSearchParams({ zip, radius: String(r), region })}`} className="btn">Search {r} miles</Link>
                ))}
                {result.inRadius > 0 && <Link href={`/find?${qs({ all: "1" })}`} className="btn btn-line">Show all {result.inRadius}</Link>}
              </div>
            </div>
          ) : (
            <ol className="mt-8 grid gap-4">
              {result.rows.map((r, i) => {
                const pass = r.ratio !== null && r.ratio >= threshold;
                return (
                  <li key={r.npi} className="card p-5 sm:p-6 grid gap-5 md:grid-cols-[auto_1.5fr_1fr_1.1fr] md:items-center rise" style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}>
                    <span className="hidden md:grid w-11 h-11 rounded-full bg-soft place-items-center font-bold tnum" aria-hidden="true">{i + 1}</span>
                    <div>
                      <Link href={`/surgeon/${r.npi}`} className="font-bold text-[1.2rem] text-ink hover:text-accent">{r.name}, {r.cred}</Link>
                      <p className="text-muted">{r.type}</p>
                      <p className="mt-2 text-[.98rem]">{r.address}{r.suite ? `, ${r.suite}` : ""}<br />{r.city}, {r.st} {r.zip}</p>
                      {r.phone && <a href={`tel:${r.phone}`} className="mt-1 inline-block font-bold text-accent tnum">{fmtPhone(r.phone)}</a>}
                    </div>
                    <div>
                      <p className="text-[.85rem] font-bold text-muted">Decompressions per fusion</p>
                      <p className="flex items-baseline gap-2">
                        <span className="font-serif text-[2.4rem] font-semibold leading-none tnum">{r.ratio === null ? "—" : `${r.exact ? "" : "≥"}${r.ratio.toFixed(1)}`}</span>
                        {showAll && <span className={`text-[.85rem] font-bold rounded px-2 py-0.5 ${pass ? "bg-good-soft text-good" : "bg-soft text-muted"}`}>{pass ? `Meets ${threshold.toFixed(1)}` : "Below"}</span>}
                      </p>
                      <div className="mt-3"><RatioBar decomp={r.decomp} fusion={r.fusion} fusionSuppressed={r.fusionSuppressed} /></div>
                      {r.fusionSuppressed > 0 && <p className="mt-2 text-[.85rem] text-muted">Fusions under 11 in {r.fusionSuppressed} {r.fusionSuppressed === 1 ? "year" : "years"}, so this is the lowest the ratio can be.</p>}
                    </div>
                    <dl className="grid grid-cols-3 md:grid-cols-1 gap-2 md:gap-1.5 text-[.86rem] sm:text-[.98rem] border-t border-line pt-4 md:border-0 md:pt-0">
                      <div className="md:flex md:justify-between"><dt className="text-muted">Distance</dt><dd className="font-bold tnum">{r.miles.toFixed(1)} mi</dd></div>
                      <div className="md:flex md:justify-between"><dt className="text-muted"><span className="md:hidden">Operations</span><span className="hidden md:inline">Total operations</span></dt><dd className="font-bold tnum">{r.total}</dd></div>
                      <div className="md:flex md:justify-between"><dt className="text-muted"><span className="md:hidden">No fusion</span><span className="hidden md:inline">Decompression only</span></dt><dd className="font-bold tnum">{r.decomp}</dd></div>
                    </dl>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="mt-8 text-[.92rem] text-muted max-w-[60rem]">
            Counts are Medicare fee-for-service {regionName} operations, {yearsLabel(META.years)}{META.years.length > 1 ? " combined" : ""}. CMS hides any count under 11 to protect patient privacy, so we treat a hidden year as up to 10 and show the lowest the ratio could be. These numbers describe a surgeon&apos;s practice, not their skill, and are no substitute for a conversation with your doctor.
          </p>
        </section>
      )}
    </div>
  );
}
