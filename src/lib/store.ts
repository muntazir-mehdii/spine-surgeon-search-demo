"use client";
import { useEffect, useState } from "react";
import { DEFAULT_EVIDENCE, DEFAULT_VIDEOS, type Evidence, type Nomination, type Video } from "./content";

// Demo persistence. In production these read and write Supabase tables.
const KEYS = { videos: "gse-videos", evidence: "gse-evidence", nominations: "gse-nominations", imports: "gse-imports" } as const;
type Shape = { videos: Video[]; evidence: Evidence[]; nominations: Nomination[]; imports: ImportLog[] };
export type ImportLog = { at: string; file: string; year: number | null; rows: number; spineRows: number; surgeons: number };
const DEFAULTS: Shape = { videos: DEFAULT_VIDEOS, evidence: DEFAULT_EVIDENCE, nominations: [], imports: [] };

function read<K extends keyof Shape>(k: K): Shape[K] {
  try {
    const raw = localStorage.getItem(KEYS[k]);
    return raw ? (JSON.parse(raw) as Shape[K]) : DEFAULTS[k];
  } catch {
    return DEFAULTS[k];
  }
}

export function useStore<K extends keyof Shape>(k: K) {
  const [value, setValue] = useState<Shape[K]>(DEFAULTS[k]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(read(k));
    setReady(true);
    const on = (e: StorageEvent) => e.key === KEYS[k] && setValue(read(k));
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, [k]);
  const save = (v: Shape[K]) => {
    setValue(v);
    localStorage.setItem(KEYS[k], JSON.stringify(v));
  };
  return [value, save, ready] as const;
}

export function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}
