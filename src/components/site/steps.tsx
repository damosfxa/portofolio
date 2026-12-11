"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Line } from "@/content/collab";
import { DrawLine, Reveal } from "@/components/site/motion";

/**
 * Langkah kerja sama sebagai timeline (memang urutan, jadi bernomor). Garis terisi mengikuti
 * scroll seperti playhead, dan langkah yang sudah dilewati menyala.
 */
export function Steps({ title, steps }: { title: string; steps: { title: Line; desc: Line }[] }) {
  const { locale } = useLanguage();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const [active, setActive] = useState(reduce ? steps.length : 0);
  const head = useTransform(fill, (v) => `${Math.min(100, Math.max(0, v * 100))}%`);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (reduce) return;
    const next = Math.min(steps.length, Math.floor(p * steps.length + 0.35));
    if (next !== active) setActive(next);
  });

  const cols = steps.length >= 6 ? "lg:grid-cols-6" : "lg:grid-cols-5";

  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <h2 className="pb-4 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl">{title}</h2>
        </Reveal>
        <DrawLine className="mb-14" />

        <ol ref={ref} className={`relative grid gap-10 pl-10 lg:gap-6 lg:pl-0 lg:pt-12 ${cols}`}>
          {/* Lintasan: vertikal di HP, horizontal di layar lebar. */}
          <span aria-hidden className="absolute bottom-2 left-[11px] top-2 w-[2px] bg-line lg:inset-x-0 lg:bottom-auto lg:left-0 lg:top-[11px] lg:h-[2px] lg:w-auto" />
          <motion.span
            aria-hidden
            className="absolute bottom-2 left-[11px] top-2 w-[2px] origin-top bg-accent lg:hidden"
            style={{ scaleY: reduce ? 1 : fill }}
          />
          <motion.span
            aria-hidden
            className="absolute inset-x-0 top-[11px] hidden h-[2px] origin-left bg-accent lg:block"
            style={{ scaleX: reduce ? 1 : fill }}
          />

          {/* Kepala playhead dengan timecode, ikut ujung garis (layar lebar saja). */}
          {!reduce && (
            <motion.span aria-hidden className="absolute top-[11px] z-10 hidden -translate-x-1/2 -translate-y-1/2 lg:block" style={{ left: head }}>
              <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-accent px-2 py-0.5 font-mono text-[11px] font-medium text-on-accent">
                00:{String(Math.max(1, active)).padStart(2, "0")}
              </span>
              <span className="block h-3.5 w-3.5 rotate-45 rounded-[3px] bg-accent ring-4 ring-paper" />
            </motion.span>
          )}

          {steps.map((s, i) => {
            const on = i < active;
            return (
              <li key={s.title.id} className="group relative transition-transform duration-500 hover:-translate-y-1">
                <span
                  aria-hidden
                  className={`absolute -left-10 top-0 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-500 lg:-top-12 lg:left-0 ${
                    on ? "scale-100 border-accent bg-accent" : "scale-90 border-line bg-paper"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full transition-colors duration-500 ${on ? "bg-on-accent" : "bg-line"}`} />
                </span>
                <motion.span
                  className={`block origin-left font-display text-5xl font-semibold leading-none tracking-[-0.04em] tabular-nums transition-colors duration-500 ${
                    on ? "text-accent" : "text-line"
                  }`}
                  animate={reduce ? undefined : { scale: on ? 1 : 0.85, y: on ? 0 : 6 }}
                  transition={{ type: "spring", stiffness: 300, damping: 14 }}
                >
                  {String(i + 1).padStart(2, "0")}
                </motion.span>
                <h3 className={`mt-3 font-display text-xl font-semibold tracking-tight transition-colors duration-500 ${on ? "text-ink" : "text-ink-soft"}`}>
                  {s.title[locale]}
                </h3>
                <p className={`mt-2 leading-relaxed transition-colors duration-500 ${on ? "text-ink-soft" : "text-ink-soft/50"}`}>{s.desc[locale]}</p>
                {/* Klip kecil di bawah tiap langkah, terisi saat langkah tercapai. */}
                <span aria-hidden className="mt-4 block h-1.5 overflow-hidden rounded-full bg-line">
                  <span
                    className="block h-full origin-left rounded-full bg-accent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ transform: `scaleX(${on ? 1 : 0})` }}
                  />
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
