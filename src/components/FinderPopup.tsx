"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Region } from "@/lib/metrics";

/**
 * The site's main job, one tap away: a small card that pops up once per visit,
 * then folds into a "Find a surgeon" button in the corner.
 */
export default function FinderPopup() {
  const path = usePathname();
  const router = useRouter();
  const [state, setState] = useState<"hidden" | "pill" | "open">("hidden");
  const [zip, setZip] = useState("");
  const [region, setRegion] = useState<Region>("L");
  const [place, setPlace] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [cardVisible, setCardVisible] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const off = path.startsWith("/admin") || path.startsWith("/find") || path.startsWith("/pocket-card");

  useEffect(() => {
    if (off) return;
    const seen = sessionStorage.getItem("gse-finder") === "seen";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState("pill");
    if (seen) return;
    const t = setTimeout(() => { setState("open"); sessionStorage.setItem("gse-finder", "seen"); }, 3500);
    return () => clearTimeout(t);
  }, [off]);

  useEffect(() => {
    if (!/^\d{5}$/.test(zip)) { setPlace(null); return; } // eslint-disable-line react-hooks/set-state-in-effect
    fetch(`/api/zip?z=${zip}`).then((r) => r.json()).then((d) => setPlace(d.ok ? `${d.city}, ${d.st}` : ""));
  }, [zip]);

  useEffect(() => {
    if (state !== "open") return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setState("pill");
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [state]);

  useEffect(() => {
    const el = document.getElementById("lookup");
    if (!el) { setCardVisible(false); return; } // eslint-disable-line react-hooks/set-state-in-effect
    const io = new IntersectionObserver(([e]) => setCardVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [path]);

  if (off || state === "hidden") return null;

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{5}$/.test(zip)) { setErr("Enter a 5-digit ZIP code."); input.current?.focus(); return; }
    if (place === "") { setErr(`ZIP ${zip} was not found.`); return; }
    setState("pill");
    router.push(`/find?zip=${zip}&radius=50&region=${region}`);
  };

  if (state === "pill") {
    if (cardVisible) return null;
    return (
      <button type="button" onClick={() => { setState("open"); setTimeout(() => input.current?.focus(), 50); }}
        className="no-print fixed z-30 bottom-4 right-4 sm:bottom-6 sm:right-6 h-14 pl-4 pr-5 rounded-full bg-accent text-on-accent font-bold shadow-[0_10px_30px_rgb(10_77_140/.35)] inline-flex items-center gap-2.5 rise hover:bg-accent-2">
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" strokeLinecap="round" /></svg>
        Find a surgeon
      </button>
    );
  }

  return (
    <div role="dialog" aria-modal="false" aria-labelledby="finder-title"
      className="no-print fixed z-30 inset-x-3 bottom-3 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[380px] card !rounded-2xl p-5 shadow-[0_24px_60px_rgb(13_22_32/.25)] rise">
      <button type="button" onClick={() => setState("pill")} aria-label="Close"
        className="absolute top-3 right-3 w-10 h-10 rounded-full grid place-items-center text-muted hover:bg-soft">
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
      <p id="finder-title" className="font-serif font-semibold text-[1.35rem] leading-tight pr-10">Find a surgeon who fuses less</p>
      <p className="mt-1 text-muted text-[.92rem]">Surgeons within 50 miles, highest ratio first.</p>
      <form onSubmit={go} noValidate className="mt-4 grid gap-3">
        <div className="grid grid-cols-2 gap-1 bg-soft rounded-xl p-1" role="radiogroup" aria-label="Spine region">
          {(["L", "C"] as const).map((r) => (
            <button key={r} type="button" role="radio" aria-checked={region === r} onClick={() => setRegion(r)}
              className={`h-10 rounded-lg font-bold text-[.95rem] ${region === r ? "bg-card shadow-card text-accent" : "text-muted"}`}>
              {r === "L" ? "Lower back" : "Neck"}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <label htmlFor="finder-zip" className="sr-only">ZIP code</label>
          <input ref={input} id="finder-zip" className="field !min-h-[3.25rem] tnum tracking-[0.1em] flex-1 min-w-0" inputMode="numeric" maxLength={5}
            placeholder="ZIP code" value={zip} aria-invalid={!!err} aria-describedby="finder-help"
            onChange={(e) => { setZip(e.target.value.replace(/\D/g, "").slice(0, 5)); setErr(""); }} />
          <button className="btn !min-h-[3.25rem] !px-5">Search</button>
        </div>
        <p id="finder-help" aria-live="polite" className={`text-[.88rem] min-h-[1.3em] -mt-1 ${err ? "text-warn font-semibold" : "text-muted"}`}>
          {err || (place ? `Near ${place}` : <>Or <Link href="/#lookup" onClick={() => setState("pill")} className="text-accent font-semibold">look up a surgeon by name</Link></>)}
        </p>
      </form>
    </div>
  );
}
