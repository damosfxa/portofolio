"use client";

import { useRef, useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { MousePointer2, Pause, Play, Scissors, Type, Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { HeroTimeline } from "@/content/hero-edit";

/*
 * Mockup aplikasi edit video yang bisa dimainkan: monitor 16:9, alat (pilih, potong, teks, audio),
 * timeline tiga track dengan playhead. Dengan video asli, waktu mengikuti video; tanpa video,
 * waktu disimulasikan dan subtitle contoh ditampilkan.
 */

type Tool = "select" | "cut" | "text" | "audio";

const COPY = {
  id: {
    words: ["Detik", "pertama", "menentukan", "penonton", "bertahan", "atau", "scroll."],
    tools: { select: "Pilih", cut: "Potong", text: "Teks", audio: "Audio" },
    hintCut: "Klik timeline untuk memotong",
    hint: "Klik timeline untuk loncat",
    export: "Export",
    rendering: "Render",
    done: "Selesai",
    project: "klip-podcast.mp4",
  },
  en: {
    words: ["The", "first", "second", "decides", "if", "viewers", "stay", "or", "scroll."],
    tools: { select: "Select", cut: "Cut", text: "Text", audio: "Audio" },
    hintCut: "Click the timeline to cut",
    hint: "Click the timeline to jump",
    export: "Export",
    rendering: "Rendering",
    done: "Done",
    project: "podcast-clip.mp4",
  },
} as const;

// Klip di track video (pecahan dari durasi), gelombang audio, dan pembagian subtitle.
const CLIPS = [0, 0.22, 0.58, 0.8, 1];
const WAVE = [6, 10, 7, 14, 9, 16, 12, 8, 15, 11, 18, 9, 13, 7, 12, 17, 10, 14, 8, 11, 16, 9, 13, 6, 10, 15, 12, 8, 14, 9, 11, 7, 13, 16, 10, 8];
const FALLBACK_DURATION = 12;

const fmt = (s: number) => {
  const sec = Math.max(0, s);
  const pad = (n: number) => String(n).padStart(2, "0");
  // Menit:detik:frame (30 fps), seperti timecode aplikasi edit.
  return `${pad(Math.floor(sec / 60))}:${pad(Math.floor(sec % 60))}:${pad(Math.floor((sec % 1) * 30))}`;
};

const SFX_H: Record<HeroTimeline["sfx"][number]["kind"], string> = {
  boom: "h-full",
  shutter: "h-3/4",
  swipe: "h-1/2",
  whoosh: "h-2/3",
  pop: "h-1/2",
  heart: "h-1/3",
};

type Bin = { items: { poster: string; project: string }[]; active: number; onPick: (i: number) => void };

/** Beberapa klip sekaligus: panel media untuk berpindah klip; tiap klip punya timeline sendiri. */
export function EditorStudio({ timelines }: { timelines: HeroTimeline[] }) {
  const [active, setActive] = useState(0);
  if (timelines.length === 0) return <EditorApp />;
  const bin: Bin | undefined =
    timelines.length > 1 ? { items: timelines.map((x) => ({ poster: x.poster, project: x.project })), active, onPick: setActive } : undefined;
  // key = ganti klip memulai ulang pemutar dan timeline.
  return <EditorApp key={active} timeline={timelines[active]} bin={bin} />;
}

export function EditorApp({ timeline, bin }: { timeline?: HeroTimeline | null; bin?: Bin }) {
  const { locale } = useLanguage();
  const c = COPY[locale];
  const video = timeline?.video ?? null;
  const poster = timeline?.poster ?? null;
  // Batas klip sebagai pecahan durasi: dari timeline asli, atau contoh bawaan.
  const clipsF = timeline ? timeline.cuts.map((x) => x / timeline.duration) : CLIPS;
  const hasText = Boolean(timeline?.captions.length);
  const hasSfx = Boolean(timeline?.sfx.length);
  const wave = timeline?.wave ?? WAVE;
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [duration, setDuration] = useState(timeline?.duration ?? FALLBACK_DURATION);
  const [playing, setPlaying] = useState(!reduce);
  const [tool, setTool] = useState<Tool>("select");
  const [showText, setShowText] = useState(true);
  const [muted, setMuted] = useState(true);
  const [cuts, setCuts] = useState<number[]>([]);
  const [clip, setClip] = useState(0);
  const [word, setWord] = useState(0);
  const [cap, setCap] = useState(-1);
  const [hit, setHit] = useState(-1);
  const [render, setRender] = useState<number | null>(null);

  const t = useMotionValue(0);
  const pct = useTransform(t, (v) => `${(v / duration) * 100}%`);
  const tc = useTransform(t, fmt);

  // Jam utama: baca waktu video (atau tambah waktu simulasi) tiap frame, tanpa render ulang React.
  useAnimationFrame((_, delta) => {
    if (!playing) return;
    const v = videoRef.current;
    if (video && v) t.set(v.currentTime);
    else t.set((t.get() + delta / 1000) % duration);
  });

  // State React hanya berubah saat klip aktif atau kata subtitle berganti (beberapa kali per detik).
  useMotionValueEvent(t, "change", (v) => {
    const f = v / duration;
    const ci = Math.max(0, clipsF.findIndex((x, i) => f >= x && f < (clipsF[i + 1] ?? 2)));
    if (ci !== clip) setClip(ci);
    if (timeline) {
      // Kata kunci yang sedang tampil (sampai 2,5 detik) dan sound effect yang baru saja berbunyi.
      let k = -1;
      timeline.captions.forEach((x, i) => {
        if (x.t <= v && v - x.t < 2.5) k = i;
      });
      if (k !== cap) setCap(k);
      const h = timeline.sfx.findIndex((x) => v >= x.t && v - x.t < 0.3);
      if (h !== hit) setHit(h);
    }
    const wi = Math.min(c.words.length - 1, Math.floor(f * (c.words.length + 2)));
    if (wi !== word) setWord(wi);
  });

  const togglePlay = () => {
    const v = videoRef.current;
    if (v) {
      if (playing) v.pause();
      else v.play().catch(() => {});
    }
    setPlaying((p) => !p);
  };

  const onTrackClick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    if (tool === "cut") {
      setCuts((list) => [...list, f].slice(-5));
      return;
    }
    t.set(f * duration);
    if (videoRef.current) videoRef.current.currentTime = f * duration;
  };

  const pickTool = (next: Tool) => {
    if (next === "text") setShowText((s) => !s);
    if (next === "audio") {
      const m = !muted;
      setMuted(m);
      if (videoRef.current) videoRef.current.muted = m;
    }
    setTool(next);
  };

  const startExport = () => {
    if (render !== null) return;
    setRender(0);
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(100, Math.round(((now - start) / 1600) * 100));
      setRender(p);
      if (p < 100) requestAnimationFrame(step);
      else setTimeout(() => setRender(null), 1800);
    };
    requestAnimationFrame(step);
  };

  const tools: { id: Tool; icon: React.ReactNode; on: boolean }[] = [
    { id: "select", icon: <MousePointer2 className="h-4 w-4" />, on: tool === "select" },
    { id: "cut", icon: <Scissors className="h-4 w-4" />, on: tool === "cut" },
    { id: "text", icon: <Type className="h-4 w-4" />, on: showText },
    { id: "audio", icon: muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />, on: !muted },
  ];

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_40px_90px_-40px_rgba(215,38,79,0.45)]">
      {/* Bilah judul aplikasi */}
      <div className="flex items-center gap-3 border-b border-line bg-paper px-3 py-2">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </span>
        <span className="flex-1 truncate text-center font-mono text-xs text-ink-soft">{timeline?.project ?? c.project}</span>
        <button
          type="button"
          onClick={startExport}
          className="relative overflow-hidden rounded-md bg-accent px-3 py-1 text-xs font-semibold text-on-accent transition-transform active:scale-95"
        >
          {render !== null && <span className="absolute inset-y-0 left-0 bg-white/30" style={{ width: `${render}%` }} aria-hidden />}
          <span className="relative">{render === null ? c.export : render < 100 ? `${c.rendering} ${render}%` : `${c.done} ✓`}</span>
        </button>
      </div>

      <div className="flex">
        {/* Rel alat */}
        <div className="flex flex-col gap-1 border-r border-line bg-paper/60 p-1.5" role="toolbar" aria-label="Tools">
          {tools.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => pickTool(x.id)}
              title={c.tools[x.id]}
              aria-label={c.tools[x.id]}
              aria-pressed={x.on}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                x.on ? "bg-accent text-on-accent" : "text-ink-soft hover:bg-line/60 hover:text-ink"
              }`}
            >
              {x.icon}
            </button>
          ))}
        </div>

        {/* Pratinjau */}
        <div className="relative flex flex-1 flex-col items-center gap-3 bg-[radial-gradient(circle_at_50%_40%,color-mix(in_srgb,var(--color-accent)_12%,transparent),transparent_65%)] px-4 py-5">
          <div className="flex w-full items-center justify-center gap-3">
          {/* Monitor program 16:9, seperti di aplikasi edit. Rekaman yang tidak landscape diberi latar blur di kiri-kanan. */}
          <div className="relative aspect-video w-full max-w-[26rem] overflow-hidden rounded-lg border border-line bg-black shadow-[0_20px_50px_-30px_rgba(0,0,0,0.6)]">
            {poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={poster} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
            )}
            {video ? (
              <video
                ref={videoRef}
                src={video}
                poster={poster ?? undefined}
                autoPlay={!reduce}
                muted
                loop
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => e.currentTarget.duration && setDuration(e.currentTarget.duration)}
                className="absolute inset-0 h-full w-full object-contain"
              />
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_20%,#4B2A4F_0%,#1E1B2E_55%,#101119_100%)]" aria-hidden>
                <span className="absolute left-1/2 top-[28%] h-[18%] w-[30%] -translate-x-1/2 rounded-full bg-white/10" />
                <span className="absolute bottom-0 left-1/2 h-[38%] w-[78%] -translate-x-1/2 rounded-t-[45%] bg-white/10" />
                <span className="absolute bottom-[26%] left-[20%] h-[16%] w-[7%] rounded-full bg-white/15" />
              </div>
            )}
            {!video && showText && (
              <p className="absolute inset-x-2 bottom-[16%] text-center font-display text-[0.8rem] font-extrabold leading-[1.2] text-white" aria-hidden>
                {c.words.map((w, i) => (
                  <span
                    key={`${locale}-${i}`}
                    className={`mx-[0.1em] inline-block rounded px-[0.15em] transition-colors duration-150 ${
                      i === word ? "bg-accent text-on-accent" : i < word ? "text-white" : "text-white/40"
                    }`}
                  >
                    {w}
                  </span>
                ))}
              </p>
            )}
            {/* Garis area aman muncul saat alat Teks dipilih. */}
            {tool === "text" && showText && <span className="absolute inset-[10%] rounded border border-dashed border-accent" aria-hidden />}
          </div>

          {/* Panel media: ganti klip yang sedang diedit. */}
          {bin && (
            <div className="flex shrink-0 flex-col gap-2" role="tablist" aria-label="Media">
              {bin.items.map((m, i) => (
                <button
                  key={m.project}
                  type="button"
                  role="tab"
                  aria-selected={i === bin.active}
                  aria-label={m.project}
                  title={m.project}
                  onClick={() => bin.onPick(i)}
                  className={`relative aspect-video w-16 overflow-hidden rounded-md border-2 transition-all duration-300 hover:scale-105 ${
                    i === bin.active ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.poster} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause" : "Play"}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-paper transition-transform hover:scale-105 active:scale-95"
            >
              {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
            </button>
            <span className="font-mono text-xs tabular-nums text-ink">
              <motion.span>{tc}</motion.span>
              <span className="text-ink-soft"> / {fmt(duration)}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="border-t border-line bg-paper/60 px-3 pb-3 pt-2">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-ink-soft">
          <span>{tool === "cut" ? c.hintCut : c.hint}</span>
          {timeline && cap >= 0 && showText ? (
            <span className="rounded bg-ink px-1.5 font-semibold text-paper">T1: {timeline.captions[cap].text}</span>
          ) : (
            <span>{c.tools[tool]}</span>
          )}
        </div>
        <div className="flex gap-2">
          <div className="flex w-6 flex-col gap-1.5 pt-4 font-mono text-[11px] font-medium text-ink-soft" aria-hidden>
            <span className="flex h-8 items-center">V1</span>
            {(!timeline || hasText) && <span className="flex h-5 items-center">T1</span>}
            {hasSfx && <span className="flex h-4 items-center">S1</span>}
            <span className="flex h-7 items-center">A1</span>
          </div>

          <div
            ref={trackRef}
            onPointerDown={onTrackClick}
            className={`relative flex-1 select-none ${tool === "cut" ? "cursor-crosshair" : "cursor-pointer"}`}
            aria-hidden
          >
            {/* Penggaris waktu */}
            <div className="flex h-4 items-end justify-between border-b border-line">
              {Array.from({ length: 13 }).map((_, i) => (
                <span key={i} className={`w-px bg-line ${i % 4 === 0 ? "h-3" : "h-1.5"}`} />
              ))}
            </div>

            <div className="mt-1.5 flex flex-col gap-1.5">
              {/* V1: klip video */}
              <div className="relative flex h-8 gap-1">
                {clipsF.slice(0, -1).map((start, i) => (
                  <span
                    key={i}
                    className={`relative overflow-hidden rounded-md transition-[background-color,box-shadow] duration-300 ${
                      i === clip ? "bg-accent shadow-[0_0_0_2px_var(--color-ink)]" : "bg-accent/40"
                    }`}
                    style={{ width: `${(clipsF[i + 1] - start) * 100}%` }}
                  >
                    <span className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_18px,rgba(255,255,255,0.18)_18px_19px)]" />
                    {(timeline ? timeline.labels[i] : i === 0 ? "Intro" : null) && (
                      <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-on-accent">{timeline ? timeline.labels[i] : "Intro"}</span>
                    )}
                  </span>
                ))}
                {cuts.map((f, i) => (
                  <motion.span
                    key={`${f}-${i}`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    className="absolute -bottom-1 -top-1 w-[3px] -translate-x-1/2 rounded-full bg-paper"
                    style={{ left: `${f * 100}%` }}
                  >
                    <Scissors className="absolute -top-3.5 left-1/2 h-3 w-3 -translate-x-1/2 text-ink" />
                  </motion.span>
                ))}
              </div>

              {/* T1: subtitle / kata kunci teks */}
              {timeline ? (
                hasText && <div className={`relative h-5 rounded bg-ink/10 transition-opacity ${showText ? "opacity-100" : "opacity-30"}`}>
                  {timeline.captions.map((x, i) => {
                    const end = Math.min(x.t + 2.5, timeline.captions[i + 1]?.t ?? duration);
                    return (
                      <span
                        key={i}
                        title={x.text}
                        className={`absolute inset-y-0 rounded-sm transition-colors duration-200 ${i === cap ? "bg-ink" : "bg-ink/45"}`}
                        style={{ left: `${(x.t / duration) * 100}%`, width: `${Math.max(0.8, ((end - x.t) / duration) * 100 - 0.4)}%` }}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className={`flex h-5 gap-1 transition-opacity ${showText ? "opacity-100" : "opacity-30"}`}>
                  {[0.3, 0.35, 0.35].map((w, i) => (
                    <span key={i} className="flex items-center overflow-hidden rounded bg-ink/80 px-1.5 text-[10px] font-semibold text-paper" style={{ width: `${w * 100}%` }}>
                      <span className="truncate">{c.words.slice(i * 3, i * 3 + 3).join(" ")}</span>
                    </span>
                  ))}
                </div>
              )}

              {/* S1: sound effect */}
              {hasSfx && timeline && (
                <div className="relative flex h-4 items-end rounded bg-edit/10">
                  {timeline.sfx.map((x, i) => (
                    <span
                      key={i}
                      title={x.kind}
                      className={`absolute bottom-0 w-[3px] -translate-x-1/2 rounded-t-sm transition-transform duration-150 ${SFX_H[x.kind]} ${
                        i === hit ? "scale-y-150 bg-ink" : "bg-edit"
                      }`}
                      style={{ left: `${(x.t / duration) * 100}%`, transformOrigin: "bottom" }}
                    />
                  ))}
                </div>
              )}

              {/* A1: gelombang audio */}
              <div className="flex h-7 items-center gap-[2px] rounded bg-code/15 px-1">
                {wave.map((h, i) => (
                  <span
                    key={i}
                    className={`flex-1 rounded-full bg-code ${playing && !reduce ? "wave-bar-live" : ""} ${muted ? "opacity-50" : ""}`}
                    style={{ height: `${h + 4}px`, animationDelay: `${i * -0.05}s` }}
                  />
                ))}
              </div>
            </div>

            {/* Playhead */}
            <motion.span className="pointer-events-none absolute -bottom-1 top-0 z-10 w-0.5 -translate-x-1/2 bg-ink" style={{ left: pct }}>
              <span className="absolute -left-[5px] -top-0.5 h-3 w-3 rotate-45 rounded-[2px] bg-ink" />
            </motion.span>
          </div>
        </div>
      </div>
    </div>
  );
}
