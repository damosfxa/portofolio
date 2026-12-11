"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, ExternalLink, Images, Lock, X } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { useLanguage } from "@/contexts/LanguageContext";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { ContactSection } from "@/components/site/contact";
import { Steps } from "@/components/site/steps";
import { CODE_WORKFLOW } from "@/content/collab";
import { fallbackThumbnails, site } from "@/content/site";
import { techIcon } from "@/lib/tech-icons";
import { tidyTitle } from "@/lib/text";
import type { Certificate, Project, Skill, TestimonialItem, TimelineItem } from "@/lib/types";

type Props = { projects: Project[]; skills: Skill[]; certificates: Certificate[]; timeline: TimelineItem[]; testimonials: TestimonialItem[] };

// Thumbnail bisa berupa URL penuh, path relatif, atau kosong (pakai screenshot cadangan).
const thumbnailOf = (project: Project) => {
  const thumb = project.thumbnail;
  if (thumb) return thumb.startsWith("http") ? thumb : "/" + thumb.replace(/^\//, "");
  const key = project.link?.replace(/\/$/, "");
  return (key && fallbackThumbnails[key]) || null;
};

const imagesOf = (p: Project) =>
  [thumbnailOf(p), ...(p.gallery ?? [])].filter((x, i, all): x is string => !!x && all.indexOf(x) === i);

const btnSolid = "inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-on-accent transition-opacity hover:opacity-90";
const btnLine = "inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-semibold text-ink transition-colors hover:border-ink";

function SectionTitle({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mb-10 scroll-mt-24 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
      {children}
    </h2>
  );
}

/** Penampil gambar proyek layar penuh, dengan tombol dan panah keyboard. */
function Gallery({ title, images, onClose }: { title: string; images: string[]; onClose: () => void }) {
  const { t } = useLanguage();
  const [i, setI] = useState(0);
  const go = useCallback((d: number) => setI((v) => (v + d + images.length) % images.length), [images.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [go, onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex flex-col bg-black/90 p-4" onClick={onClose}>
      <div className="flex items-center justify-between gap-4 text-white">
        <p className="font-semibold">
          {title} <span className="text-white/60">({i + 1}/{images.length})</span>
        </p>
        <button onClick={onClose} className="rounded-full p-2 hover:bg-white/10" aria-label={t("projects.close")} autoFocus>
          <X className="h-6 w-6" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i]} alt={`${title} ${i + 1}`} className="max-h-full max-w-full rounded-lg object-contain" />
        {images.length > 1 && (
          <>
            <button onClick={() => go(-1)} className="absolute left-0 rounded-full bg-black/50 p-3 text-white hover:bg-black/70" aria-label={t("projects.prev")}>
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button onClick={() => go(1)} className="absolute right-0 rounded-full bg-black/50 p-3 text-white hover:bg-black/70" aria-label={t("projects.next")}>
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function ProjectRow({ p, flip, onGallery }: { p: Project; flip: boolean; onGallery: () => void }) {
  const { t } = useLanguage();
  const images = imagesOf(p);
  const cover = images[0];

  return (
    <article className="grid items-center gap-6 md:grid-cols-[1.25fr_1fr] md:gap-12">
      <button
        type="button"
        onClick={onGallery}
        disabled={!cover}
        className={`group relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-panel ${flip ? "md:order-2" : ""}`}
        aria-label={`${t("projects.gallery")}: ${p.title}`}
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <span className="flex h-full items-center justify-center font-display text-3xl font-bold text-ink-soft">{p.title}</span>
        )}
        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-sm font-semibold text-white">
            <Images className="h-4 w-4" /> {images.length}
          </span>
        )}
      </button>

      <div className="flex flex-col gap-4">
        {p.category && <p className="text-sm font-semibold text-accent">{p.category}</p>}
        <h3 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{p.title}</h3>
        {p.description && <p className="leading-relaxed text-ink-soft">{p.description}</p>}
        {(p.tags ?? []).length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {(p.tags ?? []).map((tag) => (
              <li key={tag} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-sm text-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {techIcon(tag) && <img src={techIcon(tag)} alt="" className="h-4 w-4 object-contain" />}
                {tag}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-3">
          {p.link && (
            <a href={p.link} target="_blank" rel="noopener noreferrer" className={btnSolid}>
              <ExternalLink className="h-4 w-4" /> {t("projects.live")}
            </a>
          )}
          {p.code_private ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-soft" title={t("projects.privateHint")}>
              <Lock className="h-4 w-4" /> {t("projects.private")}
            </span>
          ) : (
            p.github && (
              <a href={p.github} target="_blank" rel="noopener noreferrer" className={btnLine}>
                <FaGithub className="h-4 w-4" /> {t("projects.code")}
              </a>
            )
          )}
        </div>
      </div>
    </article>
  );
}

/** Halaman Programming: perkenalan, proyek, skill, perjalanan, sertifikat, cara kerja sama, kontak. */
export function ProgrammingView({ projects, skills, certificates, timeline, testimonials }: Props) {
  const { t, locale } = useLanguage();
  const [gallery, setGallery] = useState<Project | null>(null);

  // Skill dikelompokkan per kategori admin ("Backend - Framework" ditampilkan "Backend, Framework").
  const other = locale === "id" ? "Lainnya" : "Other";
  const groups = Object.entries(
    skills.reduce<Record<string, string[]>>((acc, s) => {
      const key = s.category?.trim().replace(/\s+[-–—]\s+/g, ", ") || other;
      (acc[key] ??= []).push(s.name);
      return acc;
    }, {}),
  ).sort(([a], [b]) => (a === other ? 1 : b === other ? -1 : a.localeCompare(b)));

  return (
    <div id="top" data-craft="code" className="min-h-screen bg-paper text-ink">
      <SiteHeader craft="code" />

      <main>
        {/* Perkenalan */}
        <section className="mx-auto max-w-6xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="flex max-w-3xl flex-col gap-6">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2FA36B]" aria-hidden /> {t("hero.status")}
              </p>
              <div>
                <p className="text-xl font-semibold text-ink-soft">{site.name}</p>
                <h1 className="mt-2 font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] sm:text-7xl">{t("code.title")}</h1>
              </div>
              <p className="max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl">{t("hero.intro")}</p>
              <ul className="flex flex-wrap gap-2">
                {(["hero.s1", "hero.s2", "hero.s3", "hero.s4"] as const).map((k) => (
                  <li key={k} className="rounded-full bg-accent/10 px-3.5 py-1.5 text-sm font-semibold text-accent">
                    {t(k)}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href="#projects" className={btnSolid}>
                  {t("hero.cta")}
                </a>
                <a href="#contact" className={btnLine}>
                  {t("hero.contact")}
                </a>
                {site.cv && (
                  <a href={site.cv[locale]} download className={btnLine}>
                    <Download className="h-4 w-4" /> {t("hero.cv")}
                  </a>
                )}
                <Link href="/ringkas" className="px-2 font-semibold text-ink-soft underline underline-offset-4 hover:text-ink">
                  {t("hero.quick")}
                </Link>
              </div>
            </div>
            {site.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={site.photo} alt={site.name} className="h-40 w-40 shrink-0 rounded-2xl border border-line object-cover md:h-56 md:w-56" />
            )}
          </div>
        </section>

        {/* Proyek */}
        {projects.length > 0 && (
          <section className="border-t border-line">
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
              <SectionTitle id="projects">{t("projects.title")}</SectionTitle>
              <div className="flex flex-col gap-20">
                {projects.map((p, i) => (
                  <ProjectRow key={p.id} p={p} flip={i % 2 === 1} onGallery={() => setGallery(p)} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Skill */}
        {groups.length > 0 && (
          <section className="border-t border-line">
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
              <SectionTitle>{t("skills.title")}</SectionTitle>
              <dl className="flex flex-col divide-y divide-line">
                {groups.map(([group, names]) => (
                  <div key={group} className="grid gap-3 py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
                    <dt className="font-semibold text-ink-soft">{group}</dt>
                    <dd className="flex flex-wrap gap-2">
                      {names.map((name) => (
                        <span key={name} className="inline-flex items-center gap-2 rounded-lg border border-line bg-panel px-3 py-1.5 text-sm font-semibold text-ink">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {techIcon(name) && <img src={techIcon(name)} alt="" className="h-4 w-4 object-contain" />}
                          {name}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {/* Perjalanan dan sertifikat */}
        {(timeline.length > 0 || certificates.length > 0) && (
          <section className="border-t border-line">
            <div className="mx-auto grid max-w-6xl gap-16 px-4 py-20 sm:px-6 lg:grid-cols-2">
              {timeline.length > 0 && (
                <div>
                  <SectionTitle>{t("certs.journey")}</SectionTitle>
                  <ol className="relative flex flex-col gap-8 border-l-2 border-line pl-6">
                    {timeline.map((item) => (
                      <li key={item.id} className="relative">
                        <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-accent bg-paper" aria-hidden />
                        <p className="text-sm font-semibold text-accent">{item.year}</p>
                        <h3 className="mt-1 font-bold text-ink">{item.title}</h3>
                        {item.description && <p className="mt-1 leading-relaxed text-ink-soft">{item.description}</p>}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {certificates.length > 0 && (
                <div>
                  <SectionTitle>{t("certs.title")}</SectionTitle>
                  <ul className="grid grid-cols-2 gap-4">
                    {certificates.map((c) => (
                      <li key={c.id}>
                        <a
                          href={c.image ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-panel transition-colors hover:border-ink"
                        >
                          {c.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={c.image} alt="" loading="lazy" className="aspect-[4/3] w-full border-b border-line object-cover" />
                          )}
                          <span className="p-3 text-sm font-semibold leading-snug text-ink">{tidyTitle(c.title)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Testimoni asli dari Admin */}
        {testimonials.length > 0 && (
          <section className="border-t border-line">
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
              <SectionTitle>{t("contact.testi")}</SectionTitle>
              <div className="grid gap-10 md:grid-cols-2">
                {testimonials.map((item) => (
                  <figure key={item.id} className="border-l-4 border-accent pl-5">
                    <blockquote className="text-lg leading-relaxed text-ink">&ldquo;{(locale === "en" && item.quote_en) || item.quote}&rdquo;</blockquote>
                    <figcaption className="mt-3 text-sm">
                      <span className="font-semibold text-ink">{item.name}</span>
                      {item.role && <span className="text-ink-soft">, {(locale === "en" && item.role_en) || item.role}</span>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        <Steps title={t("contact.flow")} steps={CODE_WORKFLOW} />
        <ContactSection craft="code" />
      </main>

      <SiteFooter />

      {gallery && <Gallery title={gallery.title} images={imagesOf(gallery)} onClose={() => setGallery(null)} />}
    </div>
  );
}
