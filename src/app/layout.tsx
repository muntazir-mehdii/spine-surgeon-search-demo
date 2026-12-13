import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Source_Serif_4 } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FinderPopup from "@/components/FinderPopup";
import "./globals.css";

const body = Atkinson_Hyperlegible_Next({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const display = Source_Serif_4({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "GlobalSpineEvidence.org | Know the numbers before spine surgery", template: "%s | GlobalSpineEvidence.org" },
  description: "Free public tool built on official CMS Medicare data. Look up how often a spine surgeon performs decompression alone versus fusion.",
  robots: { index: false, follow: false },
};

// Runs before paint so the saved theme and text size never flash.
const boot = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('gse-theme')||'light';d.dataset.theme=t;var s=localStorage.getItem('gse-size');if(s)d.dataset.size=s}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body className="min-h-dvh flex flex-col antialiased">
        <a href="#main" className="skip">Skip to main content</a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <FinderPopup />
      </body>
    </html>
  );
}
