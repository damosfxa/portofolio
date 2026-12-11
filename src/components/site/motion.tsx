"use client";

import { Fragment, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Judul yang muncul kata per kata dari balik "masker". Isi boleh campuran teks dan elemen
 * (mis. tautan); teks dipecah per kata, elemen diperlakukan sebagai satu kata.
 */
export function RevealWords({ parts, delay = 0, className = "", play = true }: { parts: ReactNode[]; delay?: number; className?: string; play?: boolean }) {
  const reduce = useReducedMotion();
  const words: ReactNode[] = [];
  parts.forEach((p) => {
    if (typeof p === "string") p.split(/\s+/).filter(Boolean).forEach((w) => words.push(w));
    else words.push(p);
  });
  return (
    <span className={className}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="inline-block overflow-hidden pb-[0.12em] align-top -mb-[0.12em]">
            <motion.span
              className="inline-block"
              initial={reduce ? false : { y: "110%", rotate: 4 }}
              animate={play ? { y: "0%", rotate: 0 } : undefined}
              transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.06 }}
            >
              {w}
            </motion.span>
          </span>
          {/* Spasi biasa di antara kata, supaya jaraknya sama dengan teks normal. */}
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </span>
  );
}

/** Blok yang naik pelan saat pertama kali terlihat di layar. */
export function Reveal({ children, delay = 0, className = "", y = 28 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Garis yang "tergambar" dari kiri ke kanan saat terlihat. */
export function DrawLine({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className={`block h-px origin-left bg-line ${className}`}
      initial={reduce ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.1, ease: EASE }}
    />
  );
}

/** Isi miring 3D mengikuti posisi mouse, lalu memantul kembali saat mouse keluar. */
export function Tilt({ children, max = 10, className = "" }: { children: ReactNode; max?: number; className?: string }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [max, -max]), { stiffness: 160, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-max, max]), { stiffness: 160, damping: 16 });
  return (
    <motion.div
      className={className}
      style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Pembungkus tombol yang sedikit "tertarik" ke arah kursor. */
export function Magnetic({ children, strength = 0.35 }: { children: ReactNode; strength?: number }) {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 14 });
  const y = useSpring(0, { stiffness: 220, damping: 14 });
  return (
    <motion.span
      className="inline-flex"
      style={reduce ? undefined : { x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/** Pita teks berjalan (animasi CSS, berhenti saat disorot). */
/** Teks berjalan. Bila `icon` diberikan, tiap item tampil dengan logonya; item tanpa logo memakai penanda belah ketupat. */
export function Marquee({ items, icon }: { items: string[]; icon?: (item: string) => string | undefined }) {
  if (items.length === 0) return null;
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center whitespace-nowrap font-display text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
          {icon ? (
            <span className="flex items-center gap-3 px-6 sm:gap-4 sm:px-10">
              {icon(item) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={icon(item)} alt="" loading="lazy" className="h-8 w-8 object-contain sm:h-11 sm:w-11" />
              ) : (
                <span className="h-2.5 w-2.5 rotate-45 bg-accent" aria-hidden />
              )}
              {item}
            </span>
          ) : (
            <>
              <span className="px-6 sm:px-10">{item}</span>
              <span className="h-2.5 w-2.5 rotate-45 bg-accent" aria-hidden />
            </>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee overflow-hidden border-y border-line py-5 sm:py-7">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
