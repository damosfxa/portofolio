"use client";

import { site } from "@/content/site";

/** Footer dengan nama besar yang terpotong di tepi bawah. */
export function SiteFooter() {
  return (
    <footer className="invert-scope overflow-hidden print:hidden">
      <p
        className="select-none whitespace-nowrap px-2 pt-2 text-center font-display font-bold leading-[0.78] tracking-[-0.05em] text-ink/10"
        style={{ fontSize: "clamp(3rem, 12.6vw, 13rem)", marginBottom: "-0.12em" }}
        aria-hidden
      >
        {Array.from(site.name).map((ch, i) => (
          <span
            key={i}
            className="inline-block transition-[transform,color] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-[0.12em] hover:-rotate-6 hover:text-ink/40"
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </p>
    </footer>
  );
}
