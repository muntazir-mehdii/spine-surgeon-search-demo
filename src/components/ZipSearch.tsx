"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import SpinePicker from "./SpinePicker";
import { RADII, type Region } from "@/lib/metrics";

type Props = { initialZip?: string; initialRadius?: number; initialRegion?: Region; layout?: "stack" | "wide" };

export default function ZipSearch({ initialZip = "", initialRadius = 50, initialRegion = "L", layout = "stack" }: Props) {
  const router = useRouter();
  const id = useId();
  const [zip, setZip] = useState(initialZip);
  const [radius, setRadius] = useState(initialRadius);
  const [region, setRegion] = useState<Region>(initialRegion);
  const [place, setPlace] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!/^\d{5}$/.test(zip)) { setPlace(null); return; } // eslint-disable-line react-hooks/set-state-in-effect
    fetch(`/api/zip?z=${zip}`).then((r) => r.json()).then((d) => setPlace(d.ok ? `${d.city}, ${d.st}` : ""));
  }, [zip]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{5}$/.test(zip)) return setError("Enter a 5-digit ZIP code, for example 33101.");
    if (place === "") return setError(`We could not find ZIP code ${zip}. Check the number and try again.`);
    setError("");
    router.push(`/find?zip=${zip}&radius=${radius}&region=${region}`);
  };

  const wide = layout === "wide";
  return (
    <form onSubmit={submit} noValidate className={wide ? "grid gap-6 lg:gap-5 lg:grid-cols-[minmax(0,.75fr)_minmax(0,1.15fr)_minmax(0,1.25fr)_auto] lg:items-start" : "grid gap-6"}>
      <div>
        <label htmlFor={`${id}-zip`} className="block font-bold mb-2">Your ZIP code</label>
        <input id={`${id}-zip`} className="field !min-h-[3.5rem] text-[1.25rem] tracking-[0.12em] tnum" inputMode="numeric" maxLength={5}
          placeholder="e.g. 33101" value={zip} aria-invalid={!!error} aria-describedby={`${id}-zip-help`}
          onChange={(e) => { setZip(e.target.value.replace(/\D/g, "").slice(0, 5)); setError(""); }} />
        <p id={`${id}-zip-help`} className={`mt-2 text-[.92rem] min-h-[1.4em] ${error ? "text-warn font-semibold" : "text-muted"}`} aria-live="polite">
          {error || (place ? `Near ${place}` : wide ? "\u00a0" : "We only use this to measure distance.")}
        </p>
      </div>
      <fieldset>
        <legend className="font-bold mb-2">How far can you travel? <span className="font-normal text-muted">(miles)</span></legend>
        <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Travel radius in miles">
          {RADII.map((r) => (
            <button key={r} type="button" role="radio" aria-checked={radius === r} className="chip tnum !px-1 !rounded-xl" onClick={() => setRadius(r)}>
              {r}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-bold mb-2">Part of the spine</legend>
        <SpinePicker value={region} onChange={setRegion} horizontal={wide} />
      </fieldset>
      <button type="submit" className={`btn !min-h-[3.6rem] text-[1.1rem] ${wide ? "lg:mt-[2.35rem]" : "w-full"}`}>
        Find surgeons
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </form>
  );
}
