export function SpineMark({ className = "" }: { className?: string }) {
  // Seven stacked vertebrae, the lower curve offset like a real lumbar lordosis.
  const xs = [14, 13, 12, 12, 13, 15, 17];
  return (
    <svg viewBox="0 0 32 40" className={className} aria-hidden="true">
      {xs.map((x, i) => (
        <rect key={i} x={x - 7} y={2 + i * 5.3} width={14} height={4} rx={2} fill="currentColor" opacity={i === 6 || i === 5 ? 1 : 0.55 + i * 0.05} />
      ))}
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid place-items-center w-10 h-10 shrink-0 rounded-xl bg-accent text-on-accent">
        <SpineMark className="w-6 h-7" />
      </span>
      <span className="leading-tight">
        <span className="block font-serif font-semibold text-[.98rem] sm:text-[1.12rem] tracking-tight">GlobalSpineEvidence<span className="text-accent">.org</span></span>
        <span className="block text-[.72rem] text-muted font-semibold">Medicare data, in plain sight</span>
      </span>
    </span>
  );
}
