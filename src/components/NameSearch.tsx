"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

type Hit = { npi: string; name: string; cred: string; type: string; city: string; st: string };

export default function NameSearch({ autoFocus = false }: { autoFocus?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); return; } // eslint-disable-line react-hooks/set-state-in-effect
    const ctrl = new AbortController();
    setLoading(true);
    const t = setTimeout(() => {
      fetch(`/api/surgeons?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => { setHits(d.results); setActive(d.results.length ? 0 : -1); setOpen(true); setLoading(false); })
        .catch(() => {});
    }, 120);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (h: Hit) => { setOpen(false); router.push(`/surgeon/${h.npi}`); };

  return (
    <div ref={box} className="relative">
      <label htmlFor={`${id}-q`} className="block font-bold mb-2">Surgeon&apos;s name</label>
      <div className="relative">
        <svg viewBox="0 0 24 24" className="w-6 h-6 absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" /></svg>
        <input id={`${id}-q`} className="field !pl-13 !min-h-[3.5rem] text-[1.1rem]" placeholder="Start typing, for example Patel or Sarah"
          autoComplete="off" autoFocus={autoFocus} value={q} role="combobox" aria-expanded={open && hits.length > 0}
          aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
          onChange={(e) => setQ(e.target.value)} onFocus={() => hits.length && setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, hits.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === "Enter" && hits[active]) { e.preventDefault(); go(hits[active]); }
            else if (e.key === "Escape") setOpen(false);
          }} />
      </div>
      {open && q.trim().length >= 2 && (
        <ul id={`${id}-list`} role="listbox" aria-label="Matching surgeons"
          className="absolute z-30 left-0 right-0 mt-2 card overflow-hidden max-h-[26rem] overflow-y-auto rise">
          {hits.length === 0 && !loading && <li className="px-5 py-4 text-muted">No surgeon matches &ldquo;{q}&rdquo;. Check the spelling, or try the last name only.</li>}
          {hits.map((h, i) => (
            <li key={h.npi} id={`${id}-opt-${i}`} role="option" aria-selected={i === active}
              onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); go(h); }}
              className={`px-5 py-3.5 cursor-pointer border-b border-line last:border-0 ${i === active ? "bg-accent-soft" : ""}`}>
              <span className="block font-bold">{h.name}, {h.cred}</span>
              <span className="block text-muted text-[.95rem]">{h.type} · {h.city}, {h.st}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
