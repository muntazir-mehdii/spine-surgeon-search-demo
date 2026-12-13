"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";

const NAV = [
  { href: "/find", label: "Find a surgeon" },
  { href: "/videos", label: "Videos" },
  { href: "/evidence", label: "Evidence" },
  { href: "/pocket-card", label: "Pocket card" },
  { href: "/about", label: "About" },
];
const SIZES = [
  { v: "", label: "Standard text size", glyph: "A", cls: "text-[.85rem]" },
  { v: "lg", label: "Large text size", glyph: "A", cls: "text-[1.05rem]" },
  { v: "xl", label: "Largest text size", glyph: "A", cls: "text-[1.3rem]" },
];

export function Controls({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [size, setSize] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme((document.documentElement.dataset.theme as "light" | "dark") || "light");
    setSize(document.documentElement.dataset.size || "");
  }, []);
  const applyTheme = (t: "light" | "dark") => {
    setTheme(t);
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("gse-theme", t);
  };
  const applySize = (s: string) => {
    setSize(s);
    const root = document.documentElement;
    if (s) root.setAttribute("data-size", s);
    else root.removeAttribute("data-size");
    localStorage.setItem("gse-size", s);
  };
  return (
    <div className={`flex items-center gap-2 ${compact ? "" : ""}`}>
      <div role="group" aria-label="Text size" className="flex items-end rounded-xl border-2 border-line p-0.5 h-11">
        {SIZES.map((s) => (
          <button key={s.v} type="button" onClick={() => applySize(s.v)} aria-label={s.label} aria-pressed={size === s.v}
            className={`w-9 h-full rounded-lg font-bold ${s.cls} ${size === s.v ? "bg-ink text-bg" : "text-ink hover:bg-soft"}`}>
            {s.glyph}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => applyTheme(theme === "dark" ? "light" : "dark")}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        className="h-11 px-3 rounded-xl border-2 border-line inline-flex items-center gap-2 font-bold text-[.9rem] hover:bg-soft">
        {theme === "dark" ? (
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 1.5v2.5M12 20v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M1.5 12H4M20 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" strokeLinecap="round" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" strokeLinejoin="round" /></svg>
        )}
        <span className={compact ? "" : "sr-only"}>{theme === "dark" ? "Light" : "Dark"}</span>
      </button>
    </div>
  );
}

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  if (path.startsWith("/admin")) return null;

  return (
    <>
    <header className={`site sticky top-0 z-40 bg-bg/95 backdrop-blur border-b transition-colors ${scrolled || open ? "border-line" : "border-transparent"}`}>
      <div className="mx-auto max-w-[1240px] px-4 sm:px-5 h-16 sm:h-[76px] flex items-center gap-3 sm:gap-6 xl:gap-4">
        <Link href="/" className="min-w-0 xl:shrink-0 no-underline" aria-label="GlobalSpineEvidence.org home"><Logo /></Link>
        <nav aria-label="Main" className="hidden xl:flex items-center gap-0.5 ml-auto">
          {NAV.map((n) => {
            const active = n.href === path;
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
                className={`px-2 py-2 rounded-lg font-semibold text-[.92rem] whitespace-nowrap no-underline hover:bg-soft ${active ? "text-accent" : "text-ink"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden xl:flex items-center gap-2 shrink-0">
          <Controls />
          <Link href="/admin" className="h-11 px-4 rounded-xl bg-ink text-bg font-bold text-[.9rem] inline-flex items-center gap-2 no-underline hover:opacity-90">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            Admin
          </Link>
        </div>
        <button type="button" className="xl:hidden ml-auto shrink-0 h-11 w-11 sm:w-auto sm:px-4 rounded-xl border-2 border-line font-bold inline-flex items-center justify-center gap-2" aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          <span className="hidden sm:inline">{open ? "Close" : "Menu"}</span>
        </button>
      </div>
    </header>
    {open && (
      <div id="mobile-nav" className="site xl:hidden fixed inset-x-0 top-16 sm:top-[76px] bottom-0 z-40 bg-bg overflow-y-auto rise">
        <div className="px-4 sm:px-5 pt-4 pb-10 max-w-[640px] mx-auto">
          <Link href="/find" className="flex items-center justify-between gap-4 rounded-2xl bg-accent text-on-accent p-5 no-underline">
            <span>
              <span className="block font-bold text-[1.15rem]">Find a surgeon near me</span>
              <span className="block opacity-90 text-[.92rem]">Search by ZIP code and distance</span>
            </span>
            <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Link>
          <nav aria-label="Main" className="mt-3 card overflow-hidden">
            {[...NAV.slice(1), { href: "/nominate", label: "Nominate a surgeon" }].map((n) => (
              <Link key={n.href} href={n.href} aria-current={n.href === path ? "page" : undefined}
                className="flex items-center justify-between px-5 py-4 text-[1.1rem] font-semibold border-b border-line last:border-0 no-underline text-ink active:bg-soft">
                {n.label}
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-muted" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </Link>
            ))}
          </nav>
          <p className="mt-6 mb-2 text-muted font-semibold text-[.92rem]">Text size and colours</p>
          <Controls compact />
          <Link href="/admin" className="mt-6 btn btn-line w-full">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            Admin sign in
          </Link>
        </div>
      </div>
    )}
    </>
  );
}
