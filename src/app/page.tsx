import Link from "next/link";
import SearchTabs from "@/components/SearchTabs";
import RatioBar from "@/components/RatioBar";
import { META, SURGEONS } from "@/lib/data";
import { DEFAULT_EVIDENCE, DEFAULT_VIDEOS } from "@/lib/content";
import { fmtRatio, totals, yearsLabel } from "@/lib/metrics";

export default function Home() {
  // Two real records from the dataset to explain the ratio with.
  const withT = SURGEONS.map((s) => ({ s, t: totals(s, "L") })).filter((x) => x.t.exact && x.t.total > 40).sort((a, b) => b.t.total - a.t.total);
  const high = withT.find((x) => x.t.ratio! > 4)!;
  const low = withT.find((x) => x.t.ratio! < 0.8)!;
  const years = META.years;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[.5] dark:opacity-[.35]"
          style={{ background: "radial-gradient(900px 420px at 85% -10%, var(--accent-soft), transparent 70%)" }} />
        <div className="mx-auto max-w-[1240px] px-5 pt-7 pb-12 sm:pt-12 sm:pb-16 lg:pt-16 lg:pb-20 grid gap-12 lg:grid-cols-[1fr_minmax(0,560px)] lg:items-start">
          <div className="lg:pt-6">
            <p className="inline-flex items-center gap-2 rounded-full border-2 border-line px-3.5 py-1 sm:px-4 sm:py-1.5 font-bold text-[.82rem] sm:text-[.9rem]">
              <span className="w-2.5 h-2.5 rounded-full bg-good" aria-hidden="true" /> Free. No sign-up. No ads.
            </p>
            <h1 className="mt-5 sm:mt-6 text-[2.05rem] sm:text-[3.2rem] lg:text-[3.6rem] font-semibold leading-[1.1]">
              Before spine surgery, see how often your surgeon fuses.
            </h1>
            <p className="mt-4 sm:mt-6 text-[1.02rem] sm:text-[1.18rem] text-muted max-w-[34em]">
              Many back and neck operations can be done without fusing bones together. This site uses official Medicare data to show how often each surgeon chooses decompression alone, and how often they add fusion.
            </p>
            <dl className="mt-7 sm:mt-10 grid grid-cols-3 gap-2 sm:gap-4 max-w-[34rem]">
              {[
                [META.surgeons.toLocaleString("en-US"), "spine surgeons"],
                [years.length > 1 ? String(years.length) : years[0], years.length > 1 ? "years of Medicare data" : "Medicare data year"],
                ["2", "Scandinavian trials"],
              ].map(([v, l]) => (
                <div key={l} className="border-l-[3px] sm:border-l-4 border-accent pl-2.5 sm:pl-3">
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-serif text-[1.35rem] sm:text-[1.75rem] font-semibold tnum leading-none">{v}</dd>
                  <dd className="text-muted text-[.78rem] sm:text-[.9rem] mt-1.5 leading-snug">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <SearchTabs />
        </div>
      </section>

      {/* How to read */}
      <section className="mx-auto max-w-[1240px] px-5 py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
          <div>
            <h2 className="text-[1.75rem] sm:text-[2.5rem] font-semibold">One number to bring to your appointment</h2>
            <p className="mt-5 text-[1.1rem] text-muted">
              For each surgeon we count two kinds of operation in Medicare records, then divide one by the other.
            </p>
            <ol className="mt-8 space-y-5">
              {[
                ["Decompression only", "Bone or disc pressing on a nerve is removed. The spine keeps its movement."],
                ["Including fusion", "Two or more vertebrae are joined with bone graft, usually with screws and rods."],
                ["The ratio", "Decompressions for every one fusion. A higher number means the surgeon fuses less often."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="shrink-0 w-10 h-10 rounded-full bg-accent text-on-accent grid place-items-center font-bold" aria-hidden="true">{i + 1}</span>
                  <div><p className="font-bold text-[1.1rem]">{t}</p><p className="text-muted">{d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid gap-5">
            {[{ x: high, tag: "Fuses less often" }, { x: low, tag: "Fuses more often" }].map(({ x, tag }) => (
              <div key={x.s.n} className="card p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[.85rem] font-bold text-muted">Example · Lumbar · Medicare {yearsLabel(years)}</p>
                    <p className="mt-1 font-bold text-[1.2rem]">{x.s.t === "Neurosurgery" ? "A neurosurgeon" : "An orthopedic surgeon"} in {x.s.st}</p>
                    <p className="text-muted">Name left out on purpose. Search to see any surgeon.</p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-[2.2rem] sm:text-[2.6rem] font-semibold leading-none tnum">{fmtRatio(x.t)}</p>
                    <p className="text-[.85rem] text-muted mt-1">{tag}</p>
                  </div>
                </div>
                <div className="mt-5"><RatioBar decomp={x.t.decomp} fusion={x.t.fusion} size="lg" /></div>
                <p className="mt-3 text-[.95rem] tnum">
                  <b>{x.t.decomp}</b> decompression only · <b>{x.t.fusion}</b> including fusion
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Evidence */}
      <section className="bg-soft border-y border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[40rem]">
              <h2 className="text-[1.75rem] sm:text-[2.5rem] font-semibold">What the Scandinavian trials found</h2>
              <p className="mt-4 text-[1.1rem] text-muted">Sweden and Norway ran two of the largest randomized trials comparing decompression alone with decompression plus fusion.</p>
            </div>
            <Link href="/evidence" className="btn btn-line">Open the evidence library</Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {DEFAULT_EVIDENCE.map((e) => (
              <article key={e.id} className="card p-5 sm:p-7">
                <p className="font-bold text-[.9rem] text-accent">{e.country} · {e.year} · {e.kind}</p>
                <p className="mt-3 font-serif text-[1.3rem] sm:text-[1.5rem] leading-snug font-semibold">{e.finding}</p>
                <p className="mt-4 text-muted">{e.detail}</p>
                <p className="mt-5 text-[.88rem] text-muted"><a href={e.link} className="text-accent font-semibold" target="_blank" rel="noreferrer">{e.source}</a></p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Videos */}
      <section className="mx-auto max-w-[1240px] px-5 py-14 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[40rem]">
            <h2 className="text-[1.75rem] sm:text-[2.5rem] font-semibold">Spinal Fusion Myths, in seven short videos</h2>
            <p className="mt-4 text-[1.1rem] text-muted">Recorded by our founder for patients and families. Watch them in order, or pick the question you have.</p>
          </div>
          <Link href="/videos" className="btn btn-line">See all seven</Link>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DEFAULT_VIDEOS.slice(0, 4).map((v) => (
            <li key={v.part}>
              <Link href={`/videos#part-${v.part}`} className="block card p-5 h-full no-underline text-ink hover:border-accent transition-colors">
                <span className="font-serif text-[2.4rem] font-semibold text-accent leading-none tnum">{String(v.part).padStart(2, "0")}</span>
                <p className="mt-3 font-bold text-[1.08rem] leading-snug">{v.title}</p>
                <p className="mt-2 text-muted text-[.95rem]">{v.summary}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* Pocket card + nominate */}
      <section className="mx-auto max-w-[1240px] px-5 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[1.3rem] bg-accent text-on-accent p-6 sm:p-10 grid gap-8 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <h2 className="text-[1.6rem] sm:text-[2.2rem] font-semibold">Take five questions to your next appointment</h2>
            <p className="mt-3 text-[1.08rem] opacity-90">A one-page card that prints on any home printer. Fold it, and hand it to your surgeon.</p>
            <Link href="/pocket-card" className="mt-6 inline-flex btn !bg-bg !text-ink !border-bg">Open the pocket card</Link>
          </div>
          <div aria-hidden="true" className="hidden sm:block w-36 rotate-3 rounded-lg bg-bg text-ink p-4 shadow-xl text-[.55rem] leading-tight">
            <p className="font-serif font-semibold text-[.8rem]">5 questions</p>
            {[1, 2, 3, 4, 5].map((n) => <p key={n} className="mt-1.5 border-b border-line pb-1">{n}. ______________</p>)}
          </div>
        </div>
        <div className="card p-6 sm:p-10">
          <h2 className="text-[1.6rem] sm:text-[1.9rem] font-semibold">Know a surgeon who should be here?</h2>
          <p className="mt-3 text-muted text-[1.05rem]">Patients and doctors can nominate a surgeon for review. It takes a minute.</p>
          <Link href="/nominate" className="mt-6 btn">Nominate a surgeon</Link>
        </div>
      </section>
    </>
  );
}
