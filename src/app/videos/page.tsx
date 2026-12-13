"use client";
import { useState } from "react";
import { useStore, youtubeId } from "@/lib/store";

export default function VideosPage() {
  const [videos] = useStore("videos");
  const [playing, setPlaying] = useState<number | null>(null);
  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-12">
      <h1 className="text-[2.4rem] sm:text-[3rem] font-semibold max-w-[20ch]">Spinal Fusion Myths: a seven-part series</h1>
      <p className="mt-4 text-[1.15rem] text-muted max-w-[40rem]">Short talks for patients and families. Each one answers a single question in plain language. Captions are on by default.</p>
      <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((v) => {
          const id = youtubeId(v.url);
          return (
            <li key={v.part} id={`part-${v.part}`} className="card overflow-hidden scroll-mt-28 flex flex-col">
              <div className="relative aspect-video bg-soft">
                {id && playing === v.part ? (
                  <iframe className="absolute inset-0 w-full h-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&cc_load_policy=1&rel=0`}
                    title={`Part ${v.part}: ${v.title}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                ) : id ? (
                  <button type="button" onClick={() => setPlaying(v.part)} className="absolute inset-0 group" aria-label={`Play part ${v.part}: ${v.title}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="w-full h-full object-cover" />
                    <span className="absolute inset-0 grid place-items-center bg-black/25 group-hover:bg-black/35 transition-colors">
                      <span className="w-18 h-18 rounded-full bg-white/95 grid place-items-center shadow-xl">
                        <svg viewBox="0 0 24 24" className="w-8 h-8 ml-1 text-[#0a4d8c]" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                      </span>
                    </span>
                  </button>
                ) : (
                  <div className="absolute inset-0 p-6 flex flex-col justify-between" style={{ background: "linear-gradient(160deg, var(--accent-soft), var(--soft))" }}>
                    <span className="font-serif text-[3.6rem] font-semibold text-accent leading-none tnum">{String(v.part).padStart(2, "0")}</span>
                    <span className="self-start rounded-full bg-card border border-line px-3 py-1 text-[.85rem] font-bold text-muted">Coming soon</span>
                  </div>
                )}
              </div>
              <div className="p-6 flex-1">
                <p className="text-[.9rem] font-bold text-accent">Part {v.part} of {videos.length}</p>
                <h2 className="mt-1 font-sans text-[1.2rem] font-bold leading-snug">{v.title}</h2>
                <p className="mt-2 text-muted">{v.summary}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
