"use client";
import type { Region } from "@/lib/metrics";

/**
 * Region selector drawn as the spine itself: 7 cervical, 12 thoracic (not used), 5 lumbar.
 * Works as a radio group by keyboard as well as by click.
 */
export default function SpinePicker({ value, onChange, horizontal = false }: { value: Region; onChange: (r: Region) => void; horizontal?: boolean }) {
  const segs = [
    ...Array.from({ length: 7 }, (_, i) => ({ r: "C" as const, i })),
    ...Array.from({ length: 12 }, (_, i) => ({ r: "T" as const, i })),
    ...Array.from({ length: 5 }, (_, i) => ({ r: "L" as const, i })),
  ];
  // gentle S-curve: cervical forward, thoracic back, lumbar forward
  const x = (k: number) => 30 + Math.sin((k / 23) * Math.PI * 2 - 0.4) * 9;
  let y = 4;
  const opts: { r: Region; title: string; sub: string }[] = [
    { r: "L", title: "Lumbar", sub: "Lower back" },
    { r: "C", title: "Cervical", sub: "Neck" },
  ];
  return (
    <div className="flex items-stretch gap-4">
      <svg viewBox="0 0 60 200" className={horizontal ? "hidden" : "w-12 shrink-0"} aria-hidden="true">
        {segs.map((s, k) => {
          const w = s.r === "C" ? 13 : s.r === "T" ? 16 : 20;
          const hgt = s.r === "C" ? 5 : s.r === "T" ? 6 : 8.5;
          const yy = y;
          y += hgt + 1.6;
          const on = s.r === value;
          return (
            <rect key={k} x={x(k) - w / 2} y={yy} width={w} height={hgt} rx={2.2}
              fill={on ? "var(--accent)" : "color-mix(in srgb, var(--muted) 30%, transparent)"} style={{ transition: "fill .2s" }} />
          );
        })}
      </svg>
      <div role="radiogroup" aria-label="Spine region" className={`flex-1 ${horizontal ? "grid grid-cols-2 gap-2" : "flex flex-col justify-between gap-2 py-0.5"}`}>
        {opts.map((o) => (
          <button key={o.r} type="button" role="radio" aria-checked={value === o.r}
            onClick={() => onChange(o.r)}
            onKeyDown={(e) => {
              if (["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) { e.preventDefault(); onChange(o.r === "L" ? "C" : "L"); }
            }}
            tabIndex={value === o.r ? 0 : -1}
            className={`text-left rounded-xl border-2 ${horizontal ? "px-3 py-1.5 min-h-[3.5rem]" : "px-4 py-2.5 min-h-[3.1rem]"} transition-colors ${value === o.r ? "border-accent bg-accent-soft" : "border-line hover:border-muted"} ${o.r === "C" ? "order-first" : ""}`}>
            <span className="block font-bold">{o.title}</span>
            <span className="block text-[.88rem] text-muted">{o.sub}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
