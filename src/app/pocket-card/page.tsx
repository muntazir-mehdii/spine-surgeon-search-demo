import type { Metadata } from "next";
import PrintButton from "@/components/PrintButton";
import { SpineMark } from "@/components/Logo";
import { POCKET_QUESTIONS } from "@/lib/content";

export const metadata: Metadata = { title: "5-Question Doctor Visit Pocket Card" };

export default function PocketCard() {
  return (
    <div className="mx-auto max-w-[900px] px-5 pt-12">
      <div className="no-print">
        <h1 className="text-[2.4rem] sm:text-[3rem] font-semibold">Your 5-question pocket card</h1>
        <p className="mt-4 text-[1.15rem] text-muted max-w-[40rem]">Print this page on standard 8.5 × 11 inch paper. Write your answers in the lines, and bring it to your appointment.</p>
        <div className="mt-6 flex flex-wrap gap-3"><PrintButton label="Print the card" /></div>
      </div>

      {/* The printable sheet: sized to letter paper in print CSS. */}
      <article className="mt-10 card p-8 sm:p-12 print:p-0 print:border-0" aria-label="Pocket card">
        <header className="flex items-start justify-between gap-6 border-b-2 border-ink pb-5">
          <div>
            <p className="font-bold text-[.95rem]">GlobalSpineEvidence.org</p>
            <h2 className="mt-1 text-[2rem] print:text-[22pt] font-semibold">5 questions to ask before spine surgery</h2>
          </div>
          <SpineMark className="w-10 h-12 text-accent shrink-0" />
        </header>
        <ol className="mt-6 grid gap-6 print:gap-[14pt]">
          {POCKET_QUESTIONS.map((x, i) => (
            <li key={i} className="grid grid-cols-[auto_1fr] gap-4">
              <span className="w-10 h-10 print:w-[24pt] print:h-[24pt] rounded-full border-2 border-ink grid place-items-center font-bold" aria-hidden="true">{i + 1}</span>
              <div>
                <p className="font-bold text-[1.15rem] print:text-[12.5pt] leading-snug">{x.q}</p>
                <p className="text-muted text-[.95rem] print:text-[10pt]">{x.why}</p>
                <div className="mt-3 space-y-5 print:space-y-[11pt]" aria-hidden="true">
                  <div className="border-b border-dashed border-muted h-1" />
                  <div className="border-b border-dashed border-muted h-1" />
                </div>
              </div>
            </li>
          ))}
        </ol>
        <footer className="mt-8 pt-4 border-t border-line text-[.85rem] print:text-[8.5pt] text-muted flex justify-between gap-4">
          <span>Surgeon: ______________________ Date: __________</span>
          <span>Educational use only. Not medical advice.</span>
        </footer>
      </article>
    </div>
  );
}
