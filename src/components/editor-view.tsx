"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Play, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { ContactSection } from "@/components/site/contact";
import { Steps } from "@/components/site/steps";
import { EDIT_PRINCIPLES, EDIT_WORKFLOW } from "@/content/collab";
import { site } from "@/content/site";
import { parseVideo } from "@/lib/video";
import type { VideoWork } from "@/lib/types";

const btnSolid = "inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-on-accent transition-opacity hover:opacity-90";
const btnLine = "inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-semibold text-ink transition-colors hover:border-ink";

const isWide = (v: VideoWork) => v.aspect === "16:9";

/** Penggaris timeline selebar halaman dengan playhead: penanda khas halaman Editor. */
function TimelineRuler() {
  return (
    <div className="relative h-10 select-none" aria-hidden>
      <div
        className="absolute inset-x-0 top-0 h-full opacity-50"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to right, var(--s-ink-soft) 0 1px, transparent 1px 12px), repeating-linear-gradient(to right, var(--s-ink-soft) 0 1px, transparent 1px 60px)",
          backgroundSize: "100% 30%, 100% 70%",
          backgroundRepeat: "no-repeat",
        }}
      />
      <div className="absolute left-[38%] top-0 h-full w-0.5 bg-edit">
        <span className="absolute -left-[5px] -top-1 h-0 w-0 border-x-[6px] border-t-[8px] border-x-transparent border-t-edit" />
      </div>
    </div>
  );
}

/** Sampul satu video: gambar dari admin, gambar otomatis dari platform, atau frame awal file video. */
function Cover({ v }: { v: VideoWork }) {
  const src = parseVideo(v.video_url);
  const thumb = v.thumbnail || (src.kind === "embed" ? src.thumb : null);
  if (thumb) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />;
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
  const className = `group relative block overflow-hidden rounded-xl border border-line bg-ink text-left ${
    wide ? "col-span-2 aspect-video" : "aspect-[9/16]"
  }`;
  const inner = (
    <>
      <Cover v={v} />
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
            <ul className="flex flex-wrap gap-2">
              {(v.tools ?? []).map((tool) => (
                <li key={tool} className="rounded-full border border-white/25 px-3 py-1 text-sm">
                  {tool}
                </li>
              ))}
            </ul>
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
export function EditorView({ videos }: { videos: VideoWork[] }) {
  const { t, locale } = useLanguage();
  const [playing, setPlaying] = useState<VideoWork | null>(null);

  return (
    <div id="top" data-craft="edit" className="min-h-screen bg-paper text-ink">
      <SiteHeader craft="edit" />

      <main>
        {/* Perkenalan */}
        <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
          <div className="flex max-w-3xl flex-col gap-6">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2FA36B]" aria-hidden /> {t("edit.status")}
            </p>
            <div>
              <p className="text-xl font-semibold text-ink-soft">{site.name}</p>
              <h1 className="mt-2 font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] sm:text-7xl">{t("edit.title")}</h1>
            </div>
            <p className="max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl">{t("edit.intro")}</p>
            <ul className="flex flex-wrap gap-2">
              {(["edit.s1", "edit.s2", "edit.s3", "edit.s4"] as const).map((k) => (
                <li key={k} className="rounded-full bg-accent/10 px-3.5 py-1.5 text-sm font-semibold text-accent">
                  {t(k)}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href="#works" className={btnSolid}>
                {t("edit.cta")}
              </a>
              <a href="#contact" className={btnLine}>
                {t("hero.contact")}
              </a>
            </div>
          </div>
          <div className="mt-16">
            <TimelineRuler />
          </div>
        </section>

        {/* Hasil edit */}
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 id="works" className="mb-10 scroll-mt-24 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t("edit.works")}
            </h2>
            {videos.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {videos.map((v) => (
                  <Tile key={v.id} v={v} onPlay={() => setPlaying(v)} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-line p-8">
                <p className="max-w-xl text-lg leading-relaxed text-ink-soft">{t("edit.empty")}</p>
                <a href="#contact" className={btnSolid}>
                  {t("hero.contact")}
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Cara mengedit (prinsip, bukan urutan) */}
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="mb-10 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">{t("edit.approach")}</h2>
            <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
              {EDIT_PRINCIPLES.map((p) => (
                <div key={p.title.id} className="border-t-2 border-accent pt-4">
                  <h3 className="font-display text-xl font-bold text-ink">{p.title[locale]}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{p.desc[locale]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Steps title={t("contact.flow")} steps={EDIT_WORKFLOW} />
        <ContactSection craft="edit" />
      </main>

      <SiteFooter />

      {playing && <Player v={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}
