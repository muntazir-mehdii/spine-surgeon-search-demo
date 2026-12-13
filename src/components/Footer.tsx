"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import meta from "@/data/meta.json";

export default function Footer() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <footer className="site mt-24 border-t border-line bg-soft">
      <div className="mx-auto max-w-[1240px] px-5 py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 text-muted max-w-[46ch]">
            A free, public-interest education project. Founded by a board-certified orthopedic spine surgeon to help patients and families ask better questions before spine surgery.
          </p>
        </div>
        <div>
          <h2 className="font-sans text-[.95rem] font-bold mb-3">Tools</h2>
          <ul className="space-y-2">
            <li><Link href="/find" className="text-ink">Find surgeons near me</Link></li>
            <li><Link href="/#lookup" className="text-ink">Look up a surgeon by name</Link></li>
            <li><Link href="/pocket-card" className="text-ink">Printable pocket card</Link></li>
            <li><Link href="/nominate" className="text-ink">Nominate a surgeon</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-[.95rem] font-bold mb-3">Learn</h2>
          <ul className="space-y-2">
            <li><Link href="/videos" className="text-ink">Spinal Fusion Myths video series</Link></li>
            <li><Link href="/evidence" className="text-ink">Global evidence library</Link></li>
            <li><Link href="/about" className="text-ink">About the founder</Link></li>
            <li><Link href="/about#disclaimer" className="text-ink">Medical disclaimer</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-6 text-[.88rem] text-muted flex flex-col md:flex-row gap-3 md:justify-between">
          <p>Educational information only, not medical advice. Always talk with your own doctor.</p>
          <p>
            Data source: CMS Medicare Physician &amp; Other Practitioners, by Provider and Service, {meta.years.join(", ")}.{" "}
            {meta.sample ? "This build uses a sample dataset with fictional surgeons." : "Preview build: procedure code lists are preliminary and not yet reviewed."}{" "}
            ZIP locations © GeoNames (CC BY 4.0).
          </p>
        </div>
      </div>
    </footer>
  );
}
