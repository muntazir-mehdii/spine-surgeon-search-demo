"use client";
import { useState } from "react";
import NameSearch from "./NameSearch";
import ZipSearch from "./ZipSearch";

export default function SearchTabs() {
  const [tab, setTab] = useState<"zip" | "name">("zip");
  const tabs = [
    { k: "zip" as const, label: "Find surgeons near me", sub: "By ZIP code and distance" },
    { k: "name" as const, label: "Look up a surgeon", sub: "By name" },
  ];
  return (
    <div id="lookup" className="card p-2 scroll-mt-28">
      <div role="tablist" aria-label="Search tools" className="grid grid-cols-2 gap-1 bg-soft rounded-[.9rem] p-1">
        {tabs.map((t) => (
          <button key={t.k} role="tab" id={`tab-${t.k}`} aria-selected={tab === t.k} aria-controls={`panel-${t.k}`} type="button"
            onClick={() => setTab(t.k)}
            className={`rounded-[.7rem] px-3 py-2.5 sm:py-3 text-left transition-colors ${tab === t.k ? "bg-card shadow-card" : "hover:bg-card/60"}`}>
            <span className={`block font-bold leading-snug text-[.95rem] sm:text-[1rem] ${tab === t.k ? "text-accent" : "text-ink"}`}>{t.label}</span>
            <span className="block text-[.85rem] text-muted">{t.sub}</span>
          </button>
        ))}
      </div>
      <div className="p-4 sm:p-6">
        <div role="tabpanel" id="panel-zip" aria-labelledby="tab-zip" hidden={tab !== "zip"}><ZipSearch /></div>
        <div role="tabpanel" id="panel-name" aria-labelledby="tab-name" hidden={tab !== "name"}>
          <NameSearch autoFocus={tab === "name"} />
          <p className="mt-4 text-muted text-[.95rem]">
            Shows the surgeon&apos;s lumbar and cervical numbers for each year, and all years combined.
          </p>
        </div>
      </div>
    </div>
  );
}
