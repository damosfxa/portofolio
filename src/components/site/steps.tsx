"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import type { Line } from "@/content/collab";

/** Langkah kerja sama berurutan (karena memang urutan, diberi nomor). */
export function Steps({ title, steps }: { title: string; steps: { title: Line; desc: Line }[] }) {
  const { locale } = useLanguage();
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="mb-10 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h2>
        <ol className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title.id} className="flex gap-4">
              <span className="font-display text-3xl font-bold leading-none text-accent tabular-nums">{i + 1}</span>
              <div>
                <h3 className="font-bold text-ink">{s.title[locale]}</h3>
                <p className="mt-1 leading-relaxed text-ink-soft">{s.desc[locale]}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
