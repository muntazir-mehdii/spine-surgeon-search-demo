type Props = { decomp: number; fusion: number; fusionSuppressed?: number; size?: "sm" | "lg" };

/** One bar, two colours: how a surgeon's operations split between decompression alone and fusion. */
export default function RatioBar({ decomp, fusion, fusionSuppressed = 0, size = "sm" }: Props) {
  const hiddenMax = fusionSuppressed * 10;
  const total = decomp + fusion + hiddenMax || 1;
  const d = (decomp / total) * 100;
  const f = (fusion / total) * 100;
  const h = (hiddenMax / total) * 100;
  const label = `${decomp} decompression-only operations and ${fusion}${hiddenMax ? ` plus up to ${hiddenMax} hidden` : ""} operations including fusion`;
  return (
    <div>
      <div className={`flex w-full overflow-hidden rounded-full bg-soft ${size === "lg" ? "h-5" : "h-3"}`} role="img" aria-label={label}>
        <span className="bg-decomp" style={{ width: `${d}%` }} />
        <span className="bg-fusion" style={{ width: `${f}%` }} />
        {h > 0 && <span style={{ width: `${h}%`, background: "repeating-linear-gradient(135deg, var(--fusion) 0 3px, transparent 3px 7px)", opacity: .7 }} />}
      </div>
      {size === "lg" && (
        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[.9rem] text-muted">
          <span className="inline-flex items-center gap-2"><i className="w-3 h-3 rounded-sm bg-decomp inline-block" />Decompression only</span>
          <span className="inline-flex items-center gap-2"><i className="w-3 h-3 rounded-sm bg-fusion inline-block" />Including fusion</span>
          {h > 0 && (
            <span className="inline-flex items-center gap-2">
              <i className="w-3 h-3 rounded-sm inline-block" style={{ background: "repeating-linear-gradient(135deg, var(--fusion) 0 2px, transparent 2px 4px)" }} />
              Hidden by CMS (fewer than 11)
            </span>
          )}
        </div>
      )}
    </div>
  );
}
