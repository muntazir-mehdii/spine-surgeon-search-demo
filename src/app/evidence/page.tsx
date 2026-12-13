"use client";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";

export default function EvidencePage() {
  const [items] = useStore("evidence");
  const [kind, setKind] = useState("All");
  const kinds = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.kind)))], [items]);
  const list = [...items].filter((i) => kind === "All" || i.kind === kind).sort((a, b) => b.year - a.year);
  return (
    <div className="mx-auto max-w-[1000px] px-4 sm:px-5 pt-8 sm:pt-12">
      <h1 className="text-[2.4rem] sm:text-[3rem] font-semibold">Global evidence library</h1>
      <p className="mt-4 text-[1.15rem] text-muted max-w-[42rem]">Clinical trials and guidelines on decompression and fusion, summarised in plain language. Every summary links to the original paper.</p>
      <div className="mt-8 flex flex-wrap gap-2" role="radiogroup" aria-label="Filter by type">
        {kinds.map((k) => <button key={k} type="button" role="radio" aria-checked={kind === k} className="chip" onClick={() => setKind(k)}>{k}</button>)}
      </div>
      <ol className="mt-8 grid gap-6">
        {list.map((e) => (
          <li key={e.id}>
            <article className="card p-7 sm:p-9">
              <p className="font-bold text-[.92rem] text-accent">{e.kind} · {e.country} · {e.year}</p>
              <h2 className="mt-2 text-[1.6rem] font-semibold">{e.title}</h2>
              <p className="mt-4 rounded-xl bg-good-soft border-l-4 border-good p-4 font-semibold text-[1.08rem]">{e.finding}</p>
              <p className="mt-4">{e.detail}</p>
              <p className="mt-5 text-[.95rem] text-muted">{e.source}</p>
              {e.link && <a href={e.link} target="_blank" rel="noreferrer" className="mt-4 btn btn-line btn-sm">Read the original paper</a>}
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}
