"use client";

import { optimized } from "@/lib/img";
import { useEffect, useState } from "react";
import { ExternalLink, Play, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { WhatsAppButton } from "@/components/site/wa-button";
import { ContactSection } from "@/components/site/contact";
import { Steps } from "@/components/site/steps";
import { EditPrinciples } from "@/components/site/edit-principles";
import { EditorStudio } from "@/components/site/editor-app";
import { HERO_EDITS, SAMPLE_WORKS } from "@/content/hero-edit";
import { DrawLine, Magnetic, Reveal, RevealWords, Marquee } from "@/components/site/motion";
import { LocalTime } from "@/components/site/local-time";
import { EDIT_FAQ, EDIT_PRINCIPLES, EDIT_WORKFLOW } from "@/content/collab";
import { Faq } from "@/components/site/faq";
import { site } from "@/content/site";
import { parseVideo } from "@/lib/video";
import type { ClientWork, VideoWork } from "@/lib/types";
import { ClientWorks } from "@/components/site/client-works";

const btnSolid = "inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-on-accent transition-opacity hover:opacity-90";
const btnLine = "inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-semibold text-ink transition-colors hover:border-ink";

const isWide = (v: VideoWork) => v.aspect === "16:9";

/** Sampul satu video: gambar dari admin, gambar otomatis dari platform, atau frame awal file video. */
function Cover({ v }: { v: VideoWork }) {
  const src = parseVideo(v.video_url);
  const thumb = v.thumbnail || (src.kind === "embed" ? src.thumb : null);
  if (thumb) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...optimized(thumb, "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw")} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />;
  }
  if (src.kind === "file") {
    return <video src={`${src.src}#t=0.5`} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />;
  }
  return <span className="absolute inset-0 bg-gradient-to-br from-edit/30 to-ink/40" />;
}

function Tile({ v, onPlay }: { v: VideoWork; onPlay: () => void }) {
  const { t } = useLanguage();
  const src = parseVideo(v.video_url);
  const wide = isWide(v);
  const className = `group relative block w-full overflow-hidden rounded-xl border border-line bg-ink text-left ${
    wide ? "col-span-2 aspect-video" : "aspect-[9/16]"
  }`;
  const inner = (
    <>
      <span className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
        <Cover v={v} />
      </span>
      <span className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/40 to-transparent" aria-hidden />
      <span className="absolute left-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-edit text-white shadow-lg transition-transform group-hover:scale-110">
        <Play className="ml-0.5 h-4 w-4 fill-current" />
      </span>
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3 sm:p-4">
        {v.category && <span className="text-xs font-semibold text-white/75">{v.category}</span>}
        <span className="font-display text-base font-bold leading-tight text-white sm:text-lg">{v.title}</span>
      </span>
    </>
  );

  // Link yang tidak dikenali dibuka di tab baru, bukan di pemutar.
  if (src.kind === "link") {
    return (
      <a href={src.href} target="_blank" rel="noopener noreferrer" className={className} aria-label={`${t("edit.source")}: ${v.title}`}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onPlay} className={className} aria-label={`${t("edit.play")}: ${v.title}`}>
      {inner}
    </button>
  );
}

/** Pemutar layar penuh: video di kiri (atau atas di HP), keterangan di sampingnya. */
function Player({ v, onClose }: { v: VideoWork; onClose: () => void }) {
  const { t } = useLanguage();
  const src = parseVideo(v.video_url);
  const wide = isWide(v);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const frame = wide ? "aspect-video w-full max-w-4xl" : "aspect-[9/16] h-[min(78dvh,760px)] max-w-full";

  return (
    <div role="dialog" aria-modal="true" aria-label={v.title} className="fixed inset-0 z-50 overflow-y-auto bg-black/90 p-4" onClick={onClose}>
      <div className="flex justify-end">
        <button onClick={onClose} className="rounded-full p-2 text-white hover:bg-white/10" aria-label={t("projects.close")} autoFocus>
          <X className="h-6 w-6" />
        </button>
      </div>
      <div
        className={`mx-auto flex min-h-[85dvh] items-center justify-center gap-8 ${wide ? "flex-col" : "flex-col md:flex-row"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${frame} overflow-hidden rounded-xl bg-black`}>
          {src.kind === "file" ? (
            <video src={src.src} controls autoPlay playsInline className="h-full w-full object-contain" />
          ) : src.kind === "embed" ? (
            <iframe
              src={src.embed}
              title={v.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : null}
        </div>
        <div className="flex w-full max-w-sm flex-col gap-3 text-white">
          {v.category && <p className="text-sm font-semibold text-edit">{v.category}</p>}
          <h3 className="font-display text-2xl font-bold leading-tight">{v.title}</h3>
          {v.description && <p className="leading-relaxed text-white/75">{v.description}</p>}
          {(v.tools ?? []).length > 0 && (
            <p className="border-t border-white/15 pt-3 text-sm text-white/60">{(v.tools ?? []).join(", ")}</p>
          )}
          {src.kind === "embed" && (
            <a href={v.video_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 self-start font-semibold underline underline-offset-4">
              <ExternalLink className="h-4 w-4" /> {t("edit.source")} ({src.platform})
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/** Halaman Editor: perkenalan, hasil edit, cara mengedit, cara kerja sama, kontak. */
export function EditorView({ videos: dbVideos, clientWorks = [] }: { videos: VideoWork[]; clientWorks?: ClientWork[] }) {
  // Belum ada video di database: tampilkan contoh hasil edit bawaan.
  const videos = dbVideos.length > 0 ? dbVideos : SAMPLE_WORKS;
  const { t } = useLanguage();
  const [playing, setPlaying] = useState<VideoWork | null>(null);

  return (
    <div id="top" data-craft="edit" className="min-h-screen bg-paper text-ink">
      <SiteHeader craft="edit" />

      <main>
        {/* Perkenalan */}
        <section className="relative overflow-hidden">
          <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1fr_1.1fr]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-soft">
              <span className="inline-flex items-center gap-2 font-semibold text-ink">
                <span className="relative flex h-2.5 w-2.5" aria-hidden>
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#2FA36B] opacity-60 motion-reduce:hidden" />
                  <span className="relative h-2.5 w-2.5 rounded-full bg-[#2FA36B]" />
                </span>
                {t("edit.status")}
              </span>
              <span className="font-mono text-xs">
                {t("home.place")}, <LocalTime />
              </span>
            </div>
            <div>
              <p className="text-xl font-medium text-ink-soft">{site.name}</p>
              <h1 className="mt-2 font-display text-[clamp(3.2rem,8vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
                <RevealWords parts={[t("edit.title")]} delay={0.1} />
              </h1>
            </div>
            <Reveal delay={0.45}>
              <p className="max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl">{t("edit.intro")}</p>
            </Reveal>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Magnetic>
                <a href="#works" className={btnSolid}>
                  {t("edit.cta")}
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#contact" className={btnLine}>
                  {t("hero.contact")}
                </a>
              </Magnetic>
            </div>
          </div>
          {/* Contoh gaya subtitle (ilustrasi, bukan potongan video klien). */}
          {/* Aplikasi edit mini dengan video dan timeline asli (lihat src/content/hero-edit.ts). */}
          <Reveal delay={0.35} y={50}>
            <EditorStudio timelines={HERO_EDITS} />
          </Reveal>
          </div>
        </section>

        <Marquee items={[t("edit.s1"), t("edit.s5"), t("edit.s2"), t("edit.s6"), t("edit.s3"), t("edit.s7"), t("edit.s4")]} />

        {/* Hasil edit */}
        <section className="border-b border-line bg-panel">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="mb-12">
              <Reveal className="flex items-end justify-between gap-4 pb-4">
                <h2 id="works" className="scroll-mt-24 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl">
                  {t("edit.works")}
                </h2>
                {videos.length > 0 && <span className="pb-2 font-mono text-sm text-ink-soft">({videos.length})</span>}
              </Reveal>
              <DrawLine />
            </div>
            {videos.length > 0 ? (
              <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 ${videos.length > 3 ? "lg:grid-cols-4" : ""}`}>
                {videos.map((v, i) => (
                  <Reveal key={v.id} delay={(i % 4) * 0.08} className={isWide(v) ? "col-span-2" : ""}>
                    <Tile v={v} onPlay={() => setPlaying(v)} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-line bg-paper p-8">
                <p className="max-w-xl text-lg leading-relaxed text-ink-soft">{t("edit.empty")}</p>
                <a href="#contact" className={btnSolid}>
                  {t("hero.contact")}
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Bersama klien */}
        <ClientWorks items={clientWorks} craft="edit" />

        <EditPrinciples title={t("edit.approach")} items={EDIT_PRINCIPLES} />

        <Steps title={t("contact.flow")} steps={EDIT_WORKFLOW} />
        <Faq title={t("faq.title")} items={EDIT_FAQ} />
        <ContactSection craft="edit" />
      </main>

      <SiteFooter />
      <WhatsAppButton craft="edit" />

      {playing && <Player v={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}
