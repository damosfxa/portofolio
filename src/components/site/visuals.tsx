"use client";

import { optimized } from "@/lib/img";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { HERO_EDITS } from "@/content/hero-edit";

/** Satu jendela browser kecil berisi screenshot proyek. */
function BrowserFrame({ src, className = "" }: { src: string | null; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-xl border border-line bg-panel shadow-[0_24px_60px_-20px_rgba(22,27,38,0.35)] ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-line bg-paper px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        <span className="ml-2 h-2 flex-1 rounded-full bg-line/70" />
      </div>
      <div className="aspect-[16/10] bg-paper">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...optimized(src, "(min-width: 768px) 30vw, 80vw")} alt="" className="h-full w-full object-cover object-top" />
        ) : (
          <div className="flex h-full flex-col gap-2 p-4">
            <span className="h-3 w-1/3 rounded bg-code/30" />
            <span className="h-2 w-2/3 rounded bg-line" />
            <span className="h-2 w-1/2 rounded bg-line" />
            <span className="mt-2 grid flex-1 grid-cols-3 gap-2">
              <span className="rounded bg-line/60" />
              <span className="rounded bg-line/60" />
              <span className="rounded bg-code/20" />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Tumpukan tiga jendela browser berisi screenshot proyek asli. Saat disorot, jendela merenggang
 * (gerak hanya karena aksi pengunjung).
 */
export function BrowserStack({ images, size = "lg" }: { images: (string | null)[]; size?: "lg" | "sm" }) {
  const shots = [images[0] ?? null, images[1] ?? null, images[2] ?? null];
  const w = size === "lg" ? "w-[78%]" : "w-[72%]";
  return (
    <div className="group relative aspect-[5/4] w-full" aria-hidden>
      <BrowserFrame
        src={shots[2]}
        className={`absolute right-0 top-0 ${w} rotate-[4deg] opacity-80 transition-transform duration-500 group-hover:translate-x-3 group-hover:-translate-y-2 group-hover:rotate-[7deg]`}
      />
      <BrowserFrame
        src={shots[1]}
        className={`absolute left-0 top-[12%] ${w} -rotate-[5deg] opacity-90 transition-transform duration-500 group-hover:-translate-x-3 group-hover:-rotate-[8deg]`}
      />
      <BrowserFrame
        src={shots[0]}
        className={`absolute bottom-0 left-[11%] ${w} transition-transform duration-500 group-hover:translate-y-2`}
      />
    </div>
  );
}

const CAPTION: Record<"id" | "en", string[]> = {
  id: ["Detik", "pertama", "menentukan", "penonton", "bertahan", "atau", "scroll."],
  en: ["The", "first", "second", "decides", "if", "viewers", "stay", "or", "scroll."],
};

/** Hitungan kata subtitle yang sedang menyala; berhenti di kata terakhir bila pengunjung memilih kurangi gerakan. */
function useWordTicker(count: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setI(count - 1);
      return;
    }
    const id = setInterval(() => setI((v) => (v + 1) % (count + 3)), 420);
    return () => clearInterval(id);
  }, [count]);
  return Math.min(i, count - 1);
}

/**
 * Bingkai HP 9:16 dengan subtitle karaoke dan timeline di bawahnya: memperlihatkan pekerjaan editor
 * (teks yang menyala mengikuti ucapan, playhead yang berjalan).
 */
export function PhoneCaption({ thumb, video, size = "lg" }: { thumb?: string | null; video?: string | null; size?: "lg" | "sm" }) {
  const { locale } = useLanguage();
  const words = CAPTION[locale];
  const active = useWordTicker(words.length);
  // Dengan video asli, progress bar dan playhead mengikuti waktu putar video; tanpa video, mengikuti subtitle contoh.
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const progress = video ? videoProgress : ((active + 1) / words.length) * 100;
  const phone = size === "lg" ? "w-[min(17rem,70vw)]" : "w-40";

  return (
    <div className="flex flex-col items-center gap-5" aria-hidden>
      <div className={`relative aspect-[9/16] ${phone} overflow-hidden rounded-[2.2rem] border-[7px] border-[#161B26] bg-[#161B26] shadow-[0_30px_70px_-25px_rgba(215,38,79,0.55)] dark:border-[#2C3240]`}>
        {video ? (
          <video
            ref={videoRef}
            src={video}
            poster={thumb ?? undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration) setVideoProgress((v.currentTime / v.duration) * 100);
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...optimized(thumb, "300px")} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_20%,#4B2A4F_0%,#1E1B2E_55%,#101119_100%)]">
            {/* Siluet pembicara podcast: kepala, bahu, mikrofon. */}
            <span className="absolute left-1/2 top-[30%] h-[18%] w-[30%] -translate-x-1/2 rounded-full bg-white/10" />
            <span className="absolute bottom-0 left-1/2 h-[38%] w-[78%] -translate-x-1/2 rounded-t-[45%] bg-white/10" />
            <span className="absolute bottom-[26%] left-[20%] h-[16%] w-[7%] rounded-full bg-white/15" />
          </div>
        )}
        {!video && <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />}
        <span className="absolute left-1/2 top-3 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />
        {/* Video asli sudah punya subtitle sendiri, jadi subtitle contoh hanya untuk tampilan tanpa video. */}
        {!video && <p className={`absolute inset-x-3 bottom-[18%] text-center font-display font-extrabold leading-[1.15] text-white ${size === "lg" ? "text-[1.35rem]" : "text-sm"}`}>
          {words.map((w, i) => (
            <span
              key={`${locale}-${i}`}
              className={`mx-[0.12em] inline-block rounded-md px-[0.15em] transition-colors duration-150 ${
                i === active ? "bg-edit text-white" : i < active ? "text-white" : "text-white/40"
              }`}
            >
              {w}
            </span>
          ))}
        </p>}
        <span className="absolute inset-x-4 bottom-4 h-1 overflow-hidden rounded-full bg-white/25">
          <span className="block h-full rounded-full bg-white transition-[width] duration-300 ease-linear" style={{ width: `${progress}%` }} />
        </span>
      </div>

      {size === "lg" && (
        <div className="relative w-[min(22rem,85vw)] rounded-lg border border-line bg-panel p-2">
          <div className="flex gap-1">
            <span className="h-6 w-[28%] rounded bg-edit/70" />
            <span className="h-6 w-[40%] rounded bg-edit/45" />
            <span className="h-6 flex-1 rounded bg-edit/25" />
          </div>
          <div className="mt-1 flex gap-1">
            <span className="h-3 w-[60%] rounded bg-code/35" />
            <span className="h-3 flex-1 rounded bg-code/20" />
          </div>
          <span
            className="absolute -top-1.5 bottom-[-6px] w-0.5 bg-ink transition-[left] duration-300 ease-linear"
            style={{ left: `calc(0.5rem + (100% - 1rem) * ${progress / 100})` }}
          >
            <span className="absolute -left-[4px] -top-1 h-2.5 w-2.5 rounded-sm bg-ink" />
          </span>
        </div>
      )}
    </div>
  );
}

/** Bingkai HP kecil berisi gambar sampul atau video asli. */
function MiniPhone({ poster, video, className = "" }: { poster: string; video?: string; className?: string }) {
  return (
    <div className={`absolute aspect-[9/16] w-[36%] overflow-hidden rounded-[1.4rem] border-[5px] border-[#161B26] bg-[#161B26] shadow-[0_24px_50px_-20px_rgba(215,38,79,0.55)] dark:border-[#2C3240] ${className}`}>
      {video ? (
        <video src={video} poster={poster} autoPlay muted loop playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <span className="absolute left-1/2 top-1.5 h-2.5 w-9 -translate-x-1/2 rounded-full bg-black" />
    </div>
  );
}

/**
 * Tiga HP berisi hasil edit asli (pasangan BrowserStack untuk sisi editor). Hanya HP depan yang
 * memutar video, dua lainnya sampul, supaya ringan. Saat disorot, HP merenggang.
 */
export function PhoneStack({ className = "" }: { className?: string }) {
  const [a, b, c] = [HERO_EDITS[1], HERO_EDITS[0], HERO_EDITS[2]];
  return (
    <div className={`group relative aspect-[5/4] w-full ${className}`} aria-hidden>
      {a && <MiniPhone poster={a.poster} className="left-[6%] top-[8%] -rotate-[9deg] opacity-90 transition-transform duration-500 group-hover:-translate-x-3 group-hover:-rotate-[13deg]" />}
      {c && <MiniPhone poster={c.poster} className="right-[6%] top-[8%] rotate-[9deg] opacity-90 transition-transform duration-500 group-hover:translate-x-3 group-hover:rotate-[13deg]" />}
      {b && <MiniPhone poster={b.poster} video={b.video} className="left-1/2 top-0 z-10 -translate-x-1/2 transition-transform duration-500 group-hover:-translate-y-2" />}
    </div>
  );
}

/** Posisi tiap HP di korsel: depan, belakang kanan, belakang kiri. */
const SLOTS = [
  { x: "0%", scale: 1, rotate: -6, opacity: 1, zIndex: 3 },
  { x: "42%", scale: 0.8, rotate: 8, opacity: 0.55, zIndex: 2 },
  { x: "-42%", scale: 0.8, rotate: -14, opacity: 0.55, zIndex: 1 },
];

/**
 * Tiga HP hasil edit yang bergantian tayang: HP depan memutar videonya, lalu semuanya bergeser
 * dan HP berikutnya maju ke depan. Hanya HP depan yang memuat video, supaya ringan.
 */
export function PhoneCarousel({ every = 7000 }: { every?: number }) {
  const items = HERO_EDITS.slice(0, 3);
  const [front, setFront] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || items.length < 2) return;
    const id = setInterval(() => setFront((f) => (f + 1) % items.length), every);
    return () => clearInterval(id);
  }, [reduce, items.length, every]);

  return (
    <div className="relative aspect-[9/16] w-40" aria-hidden>
      {items.map((m, i) => {
        const slot = SLOTS[(i - front + items.length) % items.length];
        const isFront = i === front;
        return (
          <motion.div
            key={m.video}
            className="absolute inset-0 overflow-hidden rounded-[1.8rem] border-[6px] border-[#161B26] bg-[#161B26] shadow-[0_30px_70px_-25px_rgba(215,38,79,0.55)] dark:border-[#2C3240]"
            initial={false}
            animate={{ x: slot.x, scale: slot.scale, rotate: slot.rotate, opacity: slot.opacity }}
            style={{ zIndex: slot.zIndex }}
            transition={{ type: "spring", stiffness: 140, damping: 20 }}
          >
            {isFront ? (
              <video key={`v-${front}`} src={m.video} poster={m.poster} autoPlay muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
            )}
            <span className="absolute left-1/2 top-2 h-3 w-12 -translate-x-1/2 rounded-full bg-black" />
            {isFront && (
              <span className="absolute inset-x-3 bottom-3 h-1 overflow-hidden rounded-full bg-white/25">
                <motion.span
                  key={`p-${front}`}
                  className="block h-full origin-left rounded-full bg-white"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: reduce ? 0 : every / 1000, ease: "linear" }}
                />
              </span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
