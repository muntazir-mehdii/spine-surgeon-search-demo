"use client";

export default function PrintButton({ label = "Print results" }: { label?: string }) {
  return (
    <button type="button" className="btn btn-line no-print !px-3 sm:!px-[1.4rem] text-[.92rem] sm:text-[1.02rem]" onClick={() => window.print()}>
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2" /><rect x="6" y="14" width="12" height="7" rx="1" /></svg>
      {label}
    </button>
  );
}
