"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { HERO_EDITS } from "@/content/hero-edit";
import type { Line } from "@/content/collab";
import { DrawLine, Reveal } from "@/components/site/motion";

/*
 * Ilustrasi kecil per prinsip. Semua gerak memakai animasi CSS yang hanya jalan saat kartu
 * terlihat di layar (atribut data-playing), dan lebih cepat/lebih ramai saat disorot.
 */

/** Detik pertama: timeline dengan klip "Hook" dan playhead yang terus menyapu. */
function VisualHook() {
  return (
    <div className="relative flex h-full flex-col justify-center gap-3">
      <div className="flex justify-between px-0.5 font-mono text-[11px] text-ink-soft">
        <span>0:00</span>
        <span>0:05</span>
        <span>0:10</span>
        <span>0:15</span>
      </div>
      <div className="relative flex h-12 gap-1.5">
        <span className="anim hook-clip flex w-[22%] items-center rounded-lg bg-accent px-3 text-xs font-semibold text-on-accent">Intro</span>
        <span className="flex-1 rounded-lg bg-accent/25" />
        <span className="w-[18%] rounded-lg bg-accent/15" />
        <span className="w-[14%] rounded-lg bg-accent/10" />
        <span className="anim scan absolute -top-3 bottom-[-6px] w-0.5 bg-ink">
          <span className="absolute -left-[5px] -top-1 h-3 w-3 rotate-45 bg-ink" />
        </span>
      </div>
      <div className="flex h-5 gap-1.5">
        <span className="w-[40%] rounded bg-line" />
        <span className="flex-1 rounded bg-line/60" />
      </div>
    </div>
  );
}

const WAVE = [5, 9, 14, 8, 18, 12, 22, 16, 10, 20, 26, 14, 9, 17, 24, 19, 11, 15, 21, 13, 8, 16, 23, 12, 18, 10, 14, 20, 9, 6];

/** Tidak lompat-lompat: potongan pendek yang putus vs satu waveform utuh yang "diputar". */
function VisualFlow() {
  return (
    <div className="flex h-full flex-col justify-center gap-5">
      <div className="flex items-center gap-1 opacity-40 transition-opacity duration-500 group-hover:opacity-20">
        {[18, 8, 14, 6, 20, 10].map((w, i) => (
          <span key={i} className="h-5 rounded bg-ink-soft/50" style={{ width: `${w}%`, marginLeft: i ? `${(i % 3) + 1}%` : 0 }} />
        ))}
      </div>
      <div className="relative flex h-16 items-center gap-[3px] overflow-hidden rounded-lg bg-accent/10 px-2">
        {WAVE.map((h, i) => (
          <span key={i} className="anim wave-bar flex-1 rounded-full bg-accent" style={{ height: `${h * 2}px`, animationDelay: `${i * -0.07}s` }} />
        ))}
        <span className="anim scan absolute inset-y-0 w-0.5 bg-ink/70" />
      </div>
    </div>
  );
}

const CHECKS: Record<"id" | "en", string[]> = {
  id: ["Potongan dan transisi", "Suara dan musik", "Teks dan ejaan", "Resolusi dan format"],
  en: ["Cuts and transitions", "Sound and music", "Text and spelling", "Resolution and format"],
};

/** Dicek sebelum dikirim: daftar periksa yang tercentang satu per satu saat kartu terlihat. */
function VisualCheck() {
  const { locale } = useLanguage();
  return (
    <ul className="flex h-full flex-col justify-center gap-2.5">
      {CHECKS[locale].map((label, i) => (
        <li key={label} className="flex items-center gap-3 text-sm font-medium text-ink">
          <span className="relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-line">
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 scale-50 text-accent opacity-0 transition-[opacity,transform] duration-500 group-data-[playing]:scale-100 group-data-[playing]:opacity-100"
              style={{ transitionDelay: `${300 + i * 350}ms` }}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 8.5l3.2 3L13 4.5" />
            </svg>
          </span>
          {label}
        </li>
      ))}
    </ul>
  );
}

const STYLE_LABELS: Record<"id" | "en", string[]> = {
  id: ["Serif & elemen grafis", "Blok warna tebal", "Angka & footage"],
  en: ["Serif & graphic elements", "Bold color blocks", "Numbers & footage"],
};

/** Ikut gaya channel: tiga frame hasil edit asli dengan gaya yang berbeda, merenggang saat disorot. */
function VisualStyles() {
  const { locale } = useLanguage();
  const tilt = ["-rotate-3 group-hover:-rotate-6 group-hover:-translate-x-2", "group-hover:-translate-y-1.5", "rotate-3 group-hover:rotate-6 group-hover:translate-x-2"];
  return (
    <div className="flex h-full items-stretch justify-center gap-6 sm:gap-10">
      {HERO_EDITS.slice(0, 3).map((m, i) => (
        <figure key={m.poster} className="flex h-full flex-col items-center gap-2">
          <div
            className={`relative aspect-[9/16] min-h-0 flex-1 overflow-hidden rounded-xl border-[3px] border-[#161B26] bg-[#161B26] transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] dark:border-[#2C3240] ${tilt[i]}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <figcaption className="whitespace-nowrap text-xs font-semibold text-ink-soft">{STYLE_LABELS[locale][i]}</figcaption>
        </figure>
      ))}
    </div>
  );
}

const VISUALS = [VisualHook, VisualFlow, VisualCheck, VisualStyles];
// Lebar kartu bergantian supaya tidak seperti grid templat: lebar-sempit, lalu sempit-lebar.
const SPANS = ["md:col-span-4", "md:col-span-2", "md:col-span-2", "md:col-span-4"];

function Card({ item, index }: { item: { title: Line; desc: Line }; index: number }) {
  const { locale } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const playing = useInView(ref, { margin: "-10% 0px" });
  const Visual = VISUALS[index % VISUALS.length];

  return (
    <article
      ref={ref}
      data-playing={playing || undefined}
      // Cahaya sorot mengikuti mouse: posisi disimpan di variabel CSS, tanpa render ulang React.
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className="spotlight group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel transition-[transform,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-accent/60"
    >
      <div aria-hidden className="relative h-56 border-b border-line bg-paper/60 p-6">
        <Visual />
      </div>
      <div className="relative flex flex-1 flex-col gap-2 p-6">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-ink">{item.title[locale]}</h3>
        <p className="max-w-md leading-relaxed text-ink-soft">{item.desc[locale]}</p>
      </div>
    </article>
  );
}

export function EditPrinciples({ title, items }: { title: string; items: { title: Line; desc: Line }[] }) {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <Reveal>
          <h2 className="pb-4 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl">{title}</h2>
        </Reveal>
        <DrawLine className="mb-12" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {items.map((p, i) => (
            <Reveal key={p.title.id} delay={(i % 2) * 0.1} className={SPANS[i % SPANS.length]}>
              <Card item={p} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
