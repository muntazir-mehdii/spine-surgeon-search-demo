"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { Controls } from "@/components/Header";
import { ADD_ONS, CODES, CODE_LIST } from "@/lib/codes";
import { DEFAULT_THRESHOLD } from "@/lib/metrics";
import { useStore, youtubeId, type ImportLog } from "@/lib/store";
import type { Evidence } from "@/lib/content";

type Meta = { years: string[]; surgeons: number; built: string };
const TABS = [
  { k: "overview", label: "Overview" },
  { k: "videos", label: "Videos" },
  { k: "evidence", label: "Research posts" },
  { k: "data", label: "Medicare data update" },
  { k: "nominations", label: "Nominations" },
  { k: "settings", label: "Search settings" },
] as const;
type Tab = (typeof TABS)[number]["k"];

function Saved({ show }: { show: boolean }) {
  return <span role="status" className={`text-good font-bold transition-opacity ${show ? "opacity-100" : "opacity-0"}`}>Saved. Live on the site now.</span>;
}
function useFlash() {
  const [on, setOn] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  return [on, () => { setOn(true); clearTimeout(t.current); t.current = setTimeout(() => setOn(false), 2600); }] as const;
}

/* ---------- Overview ---------- */
function Overview({ meta, go }: { meta: Meta; go: (t: Tab) => void }) {
  const [videos] = useStore("videos");
  const [evidence] = useStore("evidence");
  const [noms] = useStore("nominations");
  const [imports] = useStore("imports");
  const live = videos.filter((v) => youtubeId(v.url)).length;
  const cards: [string, string, string, Tab][] = [
    ["Surgeons in the database", meta.surgeons.toLocaleString("en-US"), `Medicare years ${meta.years.join(", ")}`, "data"],
    ["Videos live", `${live} of ${videos.length}`, live < videos.length ? "Paste the YouTube links to publish the rest" : "All parts published", "videos"],
    ["Research posts", String(evidence.length), "Shown in the evidence library", "evidence"],
    ["New nominations", String(noms.length), noms[0] ? `Latest from ${noms[0].name}` : "None yet", "nominations"],
  ];
  return (
    <div>
      <h1 className="text-[2rem] font-semibold">Good to see you</h1>
      <p className="text-muted mt-1">Everything here updates the public site straight away. No developer needed.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {cards.map(([l, v, s, t]) => (
          <button key={l} type="button" onClick={() => go(t)} className="card p-6 text-left hover:border-accent transition-colors">
            <p className="text-muted font-semibold">{l}</p>
            <p className="mt-1 font-serif text-[2.3rem] font-semibold tnum leading-tight">{v}</p>
            <p className="text-[.95rem] text-muted">{s}</p>
          </button>
        ))}
      </div>
      <div className="mt-8 card p-6">
        <p className="font-bold">Last Medicare data update</p>
        <p className="text-muted mt-1">{imports[0] ? `${imports[0].file}, checked ${new Date(imports[0].at).toLocaleString("en-US")}` : `Built ${meta.built} from the sample CMS files`}</p>
      </div>
    </div>
  );
}

/* ---------- Videos ---------- */
function Videos() {
  const [videos, save] = useStore("videos");
  const [draft, setDraft] = useState(videos);
  const [flash, show] = useFlash();
  useEffect(() => setDraft(videos), [videos]); // eslint-disable-line react-hooks/set-state-in-effect
  const set = (i: number, k: "url" | "title" | "summary", v: string) => setDraft(draft.map((d, j) => (j === i ? { ...d, [k]: v } : d)));
  return (
    <div>
      <h1 className="text-[2rem] font-semibold">Spinal Fusion Myths videos</h1>
      <p className="text-muted mt-1">Paste a YouTube link into any part. It appears on the Videos page with captions on.</p>
      <ol className="mt-8 grid gap-4">
        {draft.map((v, i) => {
          const id = youtubeId(v.url);
          return (
            <li key={v.part} className="card p-5 grid gap-4 md:grid-cols-[160px_1fr]">
              <div className="aspect-video rounded-lg bg-soft overflow-hidden grid place-items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {id ? <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" className="w-full h-full object-cover" /> : <span className="font-serif text-[2rem] text-accent font-semibold">{v.part}</span>}
              </div>
              <div className="grid gap-3">
                <div className="grid gap-3 md:grid-cols-[1fr_1.2fr]">
                  <div>
                    <label className="text-[.9rem] font-bold" htmlFor={`t${i}`}>Part {v.part} title</label>
                    <input id={`t${i}`} className="field mt-1" value={v.title} onChange={(e) => set(i, "title", e.target.value)} />
                  </div>
                  <div>
                    <label className="text-[.9rem] font-bold" htmlFor={`u${i}`}>YouTube link</label>
                    <input id={`u${i}`} className="field mt-1" placeholder="https://www.youtube.com/watch?v=…" value={v.url} onChange={(e) => set(i, "url", e.target.value)}
                      aria-invalid={!!v.url && !id} />
                    {v.url && !id && <p className="text-warn text-[.9rem] font-semibold mt-1">This does not look like a YouTube link.</p>}
                  </div>
                </div>
                <div>
                  <label className="text-[.9rem] font-bold" htmlFor={`s${i}`}>Short summary</label>
                  <input id={`s${i}`} className="field mt-1" value={v.summary} onChange={(e) => set(i, "summary", e.target.value)} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 flex items-center gap-4 sticky bottom-4">
        <button type="button" className="btn shadow-card" onClick={() => { save(draft); show(); }}>Save videos</button>
        <Link href="/videos" target="_blank" className="btn btn-line bg-card">View the page</Link>
        <Saved show={flash} />
      </div>
    </div>
  );
}

/* ---------- Evidence ---------- */
const BLANK: Omit<Evidence, "id"> = { title: "", source: "", year: new Date().getFullYear(), country: "", finding: "", detail: "", link: "", kind: "Randomized trial" };
function EvidenceAdmin() {
  const [items, save] = useStore("evidence");
  const [form, setForm] = useState(BLANK);
  const [err, setErr] = useState("");
  const [flash, show] = useFlash();
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.finding.trim()) return setErr("Add at least a title and the main finding.");
    setErr("");
    save([{ ...form, id: crypto.randomUUID() }, ...items]);
    setForm(BLANK);
    show();
  };
  const f = (k: keyof typeof BLANK, label: string, area = false) => (
    <div className={area ? "md:col-span-2" : ""}>
      <label htmlFor={`ev-${k}`} className="text-[.9rem] font-bold">{label}</label>
      {area
        ? <textarea id={`ev-${k}`} rows={3} className="field mt-1" value={String(form[k])} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
        : <input id={`ev-${k}`} className="field mt-1" value={String(form[k])} onChange={(e) => setForm({ ...form, [k]: k === "year" ? Number(e.target.value) || "" : e.target.value })} />}
    </div>
  );
  return (
    <div>
      <h1 className="text-[2rem] font-semibold">Research posts</h1>
      <p className="text-muted mt-1">Post a new trial or guideline summary. It goes to the top of the evidence library.</p>
      <form onSubmit={add} className="mt-8 card p-6 grid gap-4 md:grid-cols-2">
        {f("title", "Title")}
        {f("source", "Authors, journal, year")}
        {f("country", "Country")}
        {f("year", "Year")}
        <div>
          <label htmlFor="ev-kind" className="text-[.9rem] font-bold">Type</label>
          <select id="ev-kind" className="field mt-1" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as Evidence["kind"] })}>
            {["Randomized trial", "Guideline", "Registry", "Review"].map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
        {f("link", "Link to the paper")}
        {f("finding", "Main finding, in one sentence", true)}
        {f("detail", "Plain-language summary", true)}
        <div className="md:col-span-2 flex items-center gap-4">
          <button className="btn">Publish post</button>
          <Saved show={flash} />
          {err && <p role="alert" className="text-warn font-semibold">{err}</p>}
        </div>
      </form>
      <ul className="mt-6 grid gap-3">
        {items.map((e) => (
          <li key={e.id} className="card p-5 flex items-start justify-between gap-4">
            <div><p className="font-bold">{e.title}</p><p className="text-muted text-[.95rem]">{e.kind} · {e.country} · {e.year}</p></div>
            <button type="button" className="btn btn-line btn-sm" onClick={() => confirm(`Remove "${e.title}" from the site?`) && save(items.filter((x) => x.id !== e.id))}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Data upload ---------- */
type Check = { file: string; year: number | null; rows: number; spine: number; addOns: number; surgeons: number; byCode: Record<string, number>; missing: string[] };
const NEED = ["Rndrng_NPI", "HCPCS_Cd", "Tot_Srvcs", "Tot_Benes"];
function splitCsv(line: string) {
  const out: string[] = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur);
  return out;
}
function DataUpdate({ meta }: { meta: Meta }) {
  const [imports, save] = useStore("imports");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [check, setCheck] = useState<Check | null>(null);
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  const [done, setDone] = useState(false);

  // Reads the file in pieces, so a multi-gigabyte CMS file never sits in memory.
  const run = async (file: File) => {
    setErr(""); setCheck(null); setDone(false); setBusy(true); setProgress(0);
    const ym = file.name.match(/_D(\d{2,4})/);
    const year = ym ? (ym[1].length === 2 ? 2000 + Number(ym[1]) : Number(ym[1])) : null;
    const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
    let buf = "", header: string[] | null = null, read = 0, rows = 0, spine = 0, addOns = 0;
    const idx: Record<string, number> = {}, npis = new Set<string>(), byCode: Record<string, number> = {};
    const addOnSet = new Set(ADD_ONS);
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        read += value.length;
        buf += value;
        const lines = buf.split(/\r?\n/);
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line) continue;
          const cells = splitCsv(line);
          if (!header) {
            header = cells.map((c) => c.replace(/^﻿/, ""));
            header.forEach((h, i) => (idx[h] = i));
            const missing = NEED.filter((n) => !(n in idx));
            if (missing.length) { setErr(`This is not a CMS Provider and Service file. Missing columns: ${missing.join(", ")}.`); setBusy(false); return; }
            continue;
          }
          rows++;
          const code = cells[idx.HCPCS_Cd];
          if (addOnSet.has(code)) { addOns++; continue; }
          if (CODES[code]) { spine++; npis.add(cells[idx.Rndrng_NPI]); byCode[code] = (byCode[code] ?? 0) + (Number(cells[idx.Tot_Srvcs]) || 0); }
        }
        setProgress(Math.min(99, Math.round((read / file.size) * 100)));
      }
      setProgress(100);
      setCheck({ file: file.name, year, rows, spine, addOns, surgeons: npis.size, byCode, missing: CODE_LIST.map((c) => c.code).filter((c) => !byCode[c]) });
    } catch {
      setErr("The file could not be read. Make sure it is a .csv file.");
    }
    setBusy(false);
  };

  const publish = () => {
    if (!check) return;
    const log: ImportLog = { at: new Date().toISOString(), file: check.file, year: check.year, rows: check.rows, spineRows: check.spine, surgeons: check.surgeons };
    save([log, ...imports]);
    setDone(true);
  };

  return (
    <div>
      <h1 className="text-[2rem] font-semibold">Medicare data update</h1>
      <p className="text-muted mt-1">Once a year CMS publishes a new file. Drop it here. We check it first, then add the new year to every surgeon.</p>
      <ol className="mt-6 grid gap-2 text-[.98rem]">
        <li>1. Download <b>&ldquo;Medicare Physician &amp; Other Practitioners, by Provider and Service&rdquo;</b> for the new year from data.cms.gov.</li>
        <li>2. Drop the .csv file below. Large files are fine; it is read in pieces.</li>
        <li>3. Check the summary, then publish.</li>
      </ol>
      <label onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) run(f); }}
        className={`mt-6 block rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors ${drag ? "border-accent bg-accent-soft" : "border-line bg-card hover:border-muted"}`}>
        <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => e.target.files?.[0] && run(e.target.files[0])} />
        <svg viewBox="0 0 24 24" className="w-10 h-10 mx-auto text-accent" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <p className="mt-3 font-bold text-[1.1rem]">Drop the CMS file here, or click to choose it</p>
        <p className="text-muted">No file to hand? <a href="/sample/MUP_PHY_Prov_Svc_SAMPLE_D2023.csv" download className="text-accent font-semibold" onClick={(e) => e.stopPropagation()}>Download a sample CMS file</a> and drop it in.</p>
      </label>
      {busy && (
        <div className="mt-6 card p-5" role="status">
          <p className="font-bold">Reading file… {progress}%</p>
          <div className="mt-3 h-3 rounded-full bg-soft overflow-hidden"><div className="h-full bg-accent transition-all" style={{ width: `${progress}%` }} /></div>
        </div>
      )}
      {err && <p role="alert" className="mt-6 rounded-xl bg-warn-soft text-warn font-semibold p-5">{err}</p>}
      {check && (
        <div className="mt-6 card p-6 rise">
          <p className="font-bold text-[1.2rem]">{check.file}</p>
          <p className="text-muted">Data year {check.year ?? "unknown (rename the file to include _D2024 or similar)"}</p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-4">
            {[["Rows read", check.rows], ["Spine rows kept", check.spine], ["Add-on rows skipped", check.addOns], ["Surgeons found", check.surgeons]].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-soft p-4"><dt className="text-muted text-[.9rem] font-semibold">{l}</dt><dd className="font-serif text-[1.7rem] font-semibold tnum">{Number(v).toLocaleString("en-US")}</dd></div>
            ))}
          </dl>
          <details className="mt-5">
            <summary className="cursor-pointer font-bold">Operations by CPT code</summary>
            <table className="mt-3 w-full text-left tnum text-[.95rem]">
              <tbody>{Object.entries(check.byCode).sort((a, b) => b[1] - a[1]).map(([c, n]) => (
                <tr key={c} className="border-b border-line"><td className="py-2 pr-3 font-bold">{c}</td><td className="py-2 pr-3">{CODES[c].region} · {CODES[c].bucket}</td><td className="py-2 text-right">{n.toLocaleString("en-US")}</td></tr>
              ))}</tbody>
            </table>
          </details>
          {check.missing.length > 0 && <p className="mt-4 text-[.95rem] text-muted">Codes with no published rows (all under 11, or not billed): {check.missing.join(", ")}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            {done
              ? <p role="status" className="font-bold text-good">Checked and saved to the import history. In the full build this step loads the year into the database.</p>
              : <button type="button" className="btn" onClick={publish} disabled={!check.spine}>Publish {check.year ?? ""} data</button>}
          </div>
        </div>
      )}
      <h2 className="mt-10 font-sans text-[1.2rem] font-bold">Import history</h2>
      <ul className="mt-3 grid gap-2">
        {imports.map((l) => (
          <li key={l.at} className="card px-5 py-3 flex flex-wrap justify-between gap-2 text-[.95rem]">
            <span className="font-bold">{l.file}</span>
            <span className="text-muted tnum">{l.spineRows.toLocaleString("en-US")} spine rows · {l.surgeons.toLocaleString("en-US")} surgeons · {new Date(l.at).toLocaleDateString("en-US")}</span>
          </li>
        ))}
        <li className="card px-5 py-3 flex flex-wrap justify-between gap-2 text-[.95rem]">
          <span className="font-bold">Initial load: {meta.years.join(", ")}</span>
          <span className="text-muted tnum">{meta.surgeons.toLocaleString("en-US")} surgeons · {meta.built}</span>
        </li>
      </ul>
    </div>
  );
}

/* ---------- Nominations ---------- */
function Nominations() {
  const [list, save] = useStore("nominations");
  return (
    <div>
      <h1 className="text-[2rem] font-semibold">Nominations</h1>
      <p className="text-muted mt-1">Newest first. Reply to the sender straight from here.</p>
      {list.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-dashed border-line p-10 text-center">
          <p className="font-bold text-[1.1rem]">No nominations yet</p>
          <p className="text-muted mt-1">Send one from the <Link href="/nominate" target="_blank" className="text-accent font-semibold">public form</Link> and it shows up here.</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-3">
          {list.map((n) => (
            <li key={n.id} className="card p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <p className="font-bold text-[1.1rem]">{n.surgeon}</p>
                <p className="text-muted text-[.95rem]">{new Date(n.at).toLocaleString("en-US")}</p>
              </div>
              <p className="mt-1">From {n.name} · <a href={`mailto:${n.email}`} className="text-accent font-semibold">{n.email}</a></p>
              {n.note && <p className="mt-3 rounded-lg bg-soft p-3">{n.note}</p>}
              <button type="button" className="mt-3 btn btn-line btn-sm" onClick={() => save(list.filter((x) => x.id !== n.id))}>Mark as handled</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Settings ---------- */
function Settings() {
  const read = (r: string, d: number) => {
    const m = document.cookie.match(new RegExp(`gse-threshold-${r}=([\\d.]+)`));
    return m ? Number(m[1]) : d;
  };
  const [l, setL] = useState(DEFAULT_THRESHOLD);
  const [c, setC] = useState(1);
  const [flash, show] = useFlash();
  useEffect(() => { setL(read("L", DEFAULT_THRESHOLD)); setC(read("C", 1)); }, []); // eslint-disable-line react-hooks/set-state-in-effect
  const persist = () => {
    const year = 60 * 60 * 24 * 365;
    document.cookie = `gse-threshold-L=${l}; path=/; max-age=${year}; samesite=lax`;
    document.cookie = `gse-threshold-C=${c}; path=/; max-age=${year}; samesite=lax`;
    show();
  };
  const slider = (label: string, v: number, set: (n: number) => void, id: string) => (
    <div className="card p-6">
      <label htmlFor={id} className="font-bold text-[1.1rem]">{label}</label>
      <div className="mt-4 flex items-center gap-5">
        <input id={id} type="range" min={0.5} max={8} step={0.5} value={v} onChange={(e) => set(Number(e.target.value))} className="flex-1 accent-[var(--accent)] h-3" />
        <output htmlFor={id} className="font-serif text-[2rem] font-semibold tnum w-20 text-right">{v.toFixed(1)}</output>
      </div>
      <p className="mt-2 text-muted text-[.95rem]">ZIP search lists surgeons with a ratio of {v.toFixed(1)} or higher, highest first.</p>
    </div>
  );
  return (
    <div>
      <h1 className="text-[2rem] font-semibold">Search settings</h1>
      <p className="text-muted mt-1">The ratio a surgeon needs to appear in &ldquo;Find surgeons near me&rdquo;.</p>
      <div className="mt-8 grid gap-4">
        {slider("Lumbar threshold (decompressions per fusion)", l, setL, "thr-l")}
        {slider("Cervical threshold (decompressions per fusion)", c, setC, "thr-c")}
      </div>
      <div className="mt-5 flex items-center gap-4">
        <button type="button" className="btn" onClick={persist}>Save thresholds</button>
        <Link href="/find?zip=10021&radius=50&region=L" target="_blank" className="btn btn-line">Test a search</Link>
        <Saved show={flash} />
      </div>
      <h2 className="mt-12 font-sans text-[1.2rem] font-bold">CPT codes counted</h2>
      <p className="text-muted">Primary index codes only. Replaced with the exact lists from your Technical Specification on day one.</p>
      <div className="mt-4 card overflow-x-auto">
        <table className="w-full text-left text-[.95rem] min-w-[40rem]">
          <thead><tr className="border-b-2 border-line text-muted"><th className="p-3">Code</th><th className="p-3">Region</th><th className="p-3">Counts as</th><th className="p-3">Description</th></tr></thead>
          <tbody>{CODE_LIST.map((r) => (
            <tr key={r.code} className="border-b border-line"><td className="p-3 font-bold tnum">{r.code}</td><td className="p-3">{r.region}</td><td className="p-3">{r.bucket}</td><td className="p-3">{r.desc}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <p className="mt-3 text-[.95rem] text-muted">Excluded add-on codes: {ADD_ONS.join(", ")}.</p>
    </div>
  );
}

export default function AdminApp({ meta }: { meta: Meta }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const logout = async () => { await fetch("/api/admin/logout", { method: "POST" }); router.refresh(); };
  return (
    <div className="min-h-dvh grid lg:grid-cols-[330px_1fr] [&>*]:min-w-0">
      <aside className="border-b lg:border-b-0 lg:border-r border-line bg-soft p-5 lg:sticky lg:top-0 lg:h-dvh flex flex-col gap-6">
        <Link href="/" className="no-underline text-ink"><Logo /></Link>
        <nav aria-label="Admin" className="flex lg:flex-col gap-1 overflow-x-auto -mx-1 px-1">
          {TABS.map((t) => (
            <button key={t.k} type="button" onClick={() => setTab(t.k)} aria-current={tab === t.k ? "page" : undefined}
              className={`text-left whitespace-nowrap px-4 py-3 rounded-xl font-bold ${tab === t.k ? "bg-accent text-on-accent" : "hover:bg-card"}`}>
              {t.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden lg:flex flex-col gap-3">
          <Controls compact />
          <button type="button" onClick={logout} className="btn btn-line">Sign out</button>
        </div>
      </aside>
      <div className="p-5 sm:p-10 max-w-[1000px] w-full">
        {tab === "overview" && <Overview meta={meta} go={setTab} />}
        {tab === "videos" && <Videos />}
        {tab === "evidence" && <EvidenceAdmin />}
        {tab === "data" && <DataUpdate meta={meta} />}
        {tab === "nominations" && <Nominations />}
        {tab === "settings" && <Settings />}
        <div className="lg:hidden mt-12 flex flex-wrap gap-3"><Controls compact /><button type="button" onClick={logout} className="btn btn-line">Sign out</button></div>
      </div>
    </div>
  );
}
