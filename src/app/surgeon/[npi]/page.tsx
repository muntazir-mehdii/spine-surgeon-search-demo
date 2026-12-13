import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RatioBar from "@/components/RatioBar";
import PrintButton from "@/components/PrintButton";
import { META, getSurgeon } from "@/lib/data";
import { CODES } from "@/lib/codes";
import { fmtCount, fmtPhone, fmtRatio, totals, yearsLabel, REGION_NAME, type Region, type Surgeon } from "@/lib/metrics";

export async function generateMetadata(props: PageProps<"/surgeon/[npi]">): Promise<Metadata> {
  const { npi } = await props.params;
  const s = getSurgeon(npi);
  return { title: s ? `Dr. ${s.f} ${s.l}, ${s.c}` : "Surgeon not found" };
}

function Sup() {
  return <abbr title="CMS hides counts under 11 to protect patient privacy" className="sup no-underline">&lt;11</abbr>;
}

function RegionPanel({ s, region }: { s: Surgeon; region: Region }) {
  const t = totals(s, region);
  const years = Object.keys(s.y).sort();
  const name = REGION_NAME[region];
  const none = t.decomp === 0 && t.fusion === 0;
  return (
    <section aria-labelledby={`h-${region}`} className="card p-5 sm:p-8 min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <h2 id={`h-${region}`} className="text-[1.8rem] font-semibold">{name} spine</h2>
          <p className="text-muted">{region === "L" ? "Lower back" : "Neck"} · {years.length > 1 ? `${yearsLabel(years)} combined` : `Medicare ${years[0]}`}</p>
        </div>
        <div className="text-right">
          <p className="text-[.85rem] font-bold text-muted">Decompressions per fusion</p>
          <p className="font-serif text-[2.4rem] sm:text-[3rem] font-semibold leading-none tnum">{none ? "—" : fmtRatio(t)}</p>
        </div>
      </div>

      {none ? (
        <p className="mt-6 rounded-xl bg-soft p-5 text-muted">Every {name.toLowerCase()} count for this surgeon is under 11 in Medicare data, so CMS does not publish it.</p>
      ) : (
        <>
          <div className="mt-6"><RatioBar decomp={t.decomp} fusion={t.fusion} fusionSuppressed={t.fusionSuppressed} size="lg" /></div>
          <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              ["Total primary surgeries", t.total],
              ["Decompression only", t.decomp],
              ["Including fusion", t.fusion],
              ["Counts hidden by CMS", t.decompSuppressed + t.fusionSuppressed],
            ].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-soft p-4">
                <dt className="text-[.85rem] text-muted font-semibold leading-snug">{l}</dt>
                <dd className="mt-1 font-serif text-[1.8rem] font-semibold tnum">{v === 0 && l !== "Counts hidden by CMS" ? <span className="sup text-[1.1rem]">&lt;11</span> : v}</dd>
              </div>
            ))}
          </dl>
        </>
      )}

      <div className="mt-8 overflow-x-auto">
        <table className="w-full text-left tnum min-w-[34rem]">
          <caption className="text-left font-bold mb-3">{name} operations by calendar year</caption>
          <thead>
            <tr className="border-b-2 border-line text-[.92rem] text-muted">
              <th scope="col" className="py-3 pr-4">Year</th>
              <th scope="col" className="py-3 pr-4">Total primary</th>
              <th scope="col" className="py-3 pr-4">Decompression only</th>
              <th scope="col" className="py-3 pr-4">Including fusion</th>
              <th scope="col" className="py-3">Ratio</th>
            </tr>
          </thead>
          <tbody>
            {years.map((y) => {
              const [d, f] = s.y[y][region];
              const yt = totals(s, region, [y]);
              return (
                <tr key={y} className="border-b border-line">
                  <th scope="row" className="py-3.5 pr-4 font-bold">{y}</th>
                  <td className="py-3.5 pr-4">{d === null && f === null ? <Sup /> : <>{(d ?? 0) + (f ?? 0)}{(d === null || f === null) && <span className="text-muted"> +</span>}</>}</td>
                  <td className="py-3.5 pr-4">{d === null ? <Sup /> : fmtCount(d)}</td>
                  <td className="py-3.5 pr-4">{f === null ? <Sup /> : fmtCount(f)}</td>
                  <td className="py-3.5 font-bold">{d === null && f === null ? "—" : fmtRatio(yt)}</td>
                </tr>
              );
            })}
            <tr className="bg-accent-soft">
              <th scope="row" className="py-3.5 px-2 font-bold rounded-l-lg">All years</th>
              <td className="py-3.5 pr-4 font-bold">{none ? <Sup /> : t.total}</td>
              <td className="py-3.5 pr-4 font-bold">{t.decomp === 0 && t.decompSuppressed ? <Sup /> : t.decomp}</td>
              <td className="py-3.5 pr-4 font-bold">{t.fusion === 0 && t.fusionSuppressed ? <Sup /> : t.fusion}</td>
              <td className="py-3.5 font-bold rounded-r-lg">{none ? "—" : fmtRatio(t)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {region === "L" && (
        <aside className="mt-8 rounded-xl border-l-4 border-good bg-good-soft p-5">
          <p className="font-bold text-good">Scandinavian evidence</p>
          <p className="mt-1.5">
            In randomized trials from Sweden (2016) and Norway (2021), decompression alone did as well as decompression plus fusion for most patients with lumbar spinal stenosis, including many with a slipped vertebra.{" "}
            <Link href="/evidence" className="text-accent font-semibold">Read the trials</Link>
          </p>
        </aside>
      )}
    </section>
  );
}

export default async function SurgeonPage(props: PageProps<"/surgeon/[npi]">) {
  const { npi } = await props.params;
  const s = getSurgeon(npi);
  if (!s) notFound();
  const latest = Object.keys(s.k)[0];
  const codes = Object.entries(s.k[latest]).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-5 pt-6 sm:pt-10">
      <nav aria-label="Breadcrumb" className="text-[.95rem] text-muted no-print"><Link href="/" className="text-muted">Home</Link> / <Link href="/#lookup" className="text-muted">Look up a surgeon</Link> / Dr. {s.f} {s.l}</nav>
      <div className="print-only mb-3"><p className="font-serif text-[16pt] font-semibold">GlobalSpineEvidence.org</p></div>

      <header className="mt-4 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="font-bold text-accent">{s.t}</p>
          <h1 className="mt-1 text-[2rem] sm:text-[3rem] font-semibold">Dr. {s.f} {s.l}, {s.c}</h1>
          <p className="mt-3 text-[1.08rem]">{s.a}{s.s ? `, ${s.s}` : ""}, {s.ci}, {s.st} {s.z}</p>
          <p className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
            {s.p && <a href={`tel:${s.p}`} className="font-bold text-accent tnum">{fmtPhone(s.p)}</a>}
            <span className="text-muted tnum">NPI {s.n}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-3 no-print">
          <PrintButton label="Print this record" />
          <Link href={`/find?zip=${s.z}&radius=50&region=L`} className="btn btn-line">Other surgeons nearby</Link>
        </div>
      </header>

      <div className="mt-8 sm:mt-10 grid gap-6 [&>*]:min-w-0">
        <RegionPanel s={s} region="L" />
        <RegionPanel s={s} region="C" />
      </div>

      <details className="mt-6 card p-5 sm:p-8 group min-w-0">
        <summary className="cursor-pointer font-bold text-[1.15rem] list-none flex items-center justify-between gap-4">
          Which procedure codes were counted in {latest}?
          <span aria-hidden="true" className="text-accent text-[1.6rem] leading-none group-open:rotate-45 transition-transform">+</span>
        </summary>
        <table className="mt-5 w-full text-left tnum">
          <thead><tr className="border-b-2 border-line text-[.92rem] text-muted"><th className="py-2 pr-4">CPT code</th><th className="py-2 pr-4">What it is</th><th className="py-2 text-right">Operations</th></tr></thead>
          <tbody>
            {codes.map(([c, n]) => (
              <tr key={c} className="border-b border-line"><td className="py-2.5 pr-4 font-bold">{c}</td><td className="py-2.5 pr-4">{CODES[c]?.desc}</td><td className="py-2.5 text-right">{n}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-[.92rem] text-muted">Only primary procedure codes are counted. &ldquo;Each additional level&rdquo; add-on codes are left out so one operation is never counted twice. Codes with fewer than 11 patients are not published by CMS and do not appear here.</p>
      </details>

      <p className="mt-8 text-[.92rem] text-muted max-w-[60rem]">
        Source: CMS Medicare Physician &amp; Other Practitioners, by Provider and Service, {yearsLabel(META.years)}. Medicare fee-for-service patients only. These numbers describe a surgeon&apos;s practice pattern, not the quality of their care. Educational information, not medical advice.
      </p>
    </div>
  );
}
