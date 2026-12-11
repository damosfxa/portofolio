"use client";

import { Plus } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Line } from "@/content/collab";
import { DrawLine, Reveal } from "@/components/site/motion";

/** Daftar tanya jawab yang bisa dibuka satu per satu. Memakai <details> supaya tetap jalan tanpa JavaScript. */
export function Faq({ title, items }: { title: string; items: { q: Line; a: Line }[] }) {
  const { locale } = useLanguage();
  return (
    <section className="border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-[1fr_1.6fr] md:gap-16">
        <Reveal>
          <h2 id="faq" className="scroll-mt-24 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl">
            {title}
          </h2>
        </Reveal>
        <div>
          <DrawLine />
          {items.map((item) => (
            <details key={item.q.id} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold text-ink transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
                {item.q[locale]}
                <Plus className="h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-xl pb-6 leading-relaxed text-ink-soft">{item.a[locale]}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
