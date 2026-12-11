"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BrowserStack, PhoneCarousel } from "@/components/site/visuals";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Komposisi kecil di hero beranda: jendela proyek + HP subtitle + dua label,
 * muncul sekali lalu melayang pelan (animasi CSS, ringan).
 */
export function HeroStage({ images }: { images: (string | null)[] }) {
  const reduce = useReducedMotion();
  const pop = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 40, scale: 0.9 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 0.9, ease: EASE, delay },
  });
  const tag = "inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3.5 py-1.5 text-sm font-semibold text-ink shadow-[0_10px_30px_-12px_rgba(0,0,0,0.3)]";

  return (
    <div aria-hidden className="pointer-events-none relative h-[28rem] w-[26rem]">
      <motion.div className="absolute right-0 top-4 w-[21rem]" {...pop(0.5)}>
        <div className="float-slow">
          <BrowserStack images={images} size="sm" />
        </div>
      </motion.div>
      <motion.div data-craft="edit" className="absolute bottom-0 left-16" {...pop(0.7)}>
        <div className="float-slow [animation-delay:-3s]">
          <PhoneCarousel />
        </div>
      </motion.div>
      <motion.div data-craft="code" className="absolute left-0 top-12" {...pop(0.9)}>
        <span className={`${tag} float-fast`}>
          <span className="h-2 w-2 rounded-full bg-accent" /> React
        </span>
      </motion.div>
      <motion.div data-craft="edit" className="absolute bottom-20 right-0" {...pop(1)}>
        <span className={`${tag} float-fast font-mono [animation-delay:-1.5s]`}>
          <span className="h-2 w-2 animate-pulse rounded-full bg-accent" /> REC 00:12
        </span>
      </motion.div>
    </div>
  );
}
