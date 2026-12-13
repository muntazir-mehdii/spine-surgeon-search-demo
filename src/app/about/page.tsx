import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About the founder and medical disclaimer" };

export default function About() {
  return (
    <div className="mx-auto max-w-[1000px] px-4 sm:px-5 pt-8 sm:pt-12">
      <h1 className="text-[2.4rem] sm:text-[3rem] font-semibold">Why this site exists</h1>
      <div className="mt-10 grid gap-10 md:grid-cols-[220px_1fr]">
        <div>
          <div className="aspect-[4/5] rounded-2xl bg-soft border border-line grid place-items-center text-center p-4" aria-label="Founder photo">
            <span className="text-muted font-semibold">Founder photo</span>
          </div>
        </div>
        <div className="text-[1.1rem]">
          <p className="font-bold text-accent">Founder</p>
          <h2 className="mt-1 text-[2rem] font-semibold">A board-certified orthopedic spine surgeon, 40 years in practice</h2>
          <p className="mt-5">
            After four decades of spine surgery, our founder started GlobalSpineEvidence.org with one aim: help patients, especially seniors and their families, make informed, evidence-based decisions before they agree to an operation.
          </p>
          <p className="mt-4">
            Medicare already publishes how many operations each surgeon performs. The data is public, but it is spread across huge files that no patient can read. This site turns it into two simple searches, and puts the research next to it.
          </p>
          <p className="mt-4">The site is free to use, and needs no account.</p>
        </div>
      </div>

      <section id="disclaimer" className="mt-16 card p-8 sm:p-10 scroll-mt-28">
        <h2 className="text-[1.9rem] font-semibold">Medical disclaimer</h2>
        <ul className="mt-5 grid gap-3 text-[1.05rem] list-disc pl-6">
          <li>This website is for education only. It is not medical advice, and it does not create a doctor-patient relationship.</li>
          <li>Surgeon numbers come from public CMS Medicare data. They cover Medicare fee-for-service patients only, not private insurance or Medicare Advantage.</li>
          <li>CMS hides any count under 11 to protect patient privacy, so some numbers are shown as &ldquo;&lt;11&rdquo; or as the lowest possible value.</li>
          <li>A surgeon&apos;s ratio describes their practice pattern. It does not measure their skill, their results, or whether fusion is right for you.</li>
          <li>Always discuss treatment choices with your own doctor. In an emergency, call 911.</li>
        </ul>
        <p className="mt-6"><Link href="/pocket-card" className="btn btn-line !whitespace-normal text-center">Print the 5-question pocket card</Link></p>
      </section>
    </div>
  );
}
