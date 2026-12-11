"use client";

import { optimized } from "@/lib/img";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, ExternalLink, Images, Lock, X } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { useLanguage } from "@/contexts/LanguageContext";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { WhatsAppButton } from "@/components/site/wa-button";
import { ContactSection } from "@/components/site/contact";
import { Steps } from "@/components/site/steps";
import { CodeApp } from "@/components/site/code-app";
import { DrawLine, Magnetic, Reveal, RevealWords, Marquee } from "@/components/site/motion";
import { LocalTime } from "@/components/site/local-time";
import { CODE_WORKFLOW } from "@/content/collab";
import { site } from "@/content/site";
import { imagesOf } from "@/lib/project";
import { techIcon } from "@/lib/tech-icons";
import { tidyTitle } from "@/lib/text";
import type { Certificate, ClientWork, Project, Skill, TestimonialItem, TimelineItem } from "@/lib/types";
import { ClientWorks } from "@/components/site/client-works";

type Props = {
  projects: Project[];
  skills: Skill[];
  certificates: Certificate[];
  timeline: TimelineItem[];
  testimonials: TestimonialItem[];
  clientWorks?: ClientWork[];
};

const btnSolid = "inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-on-accent transition-opacity hover:opacity-90";
const btnLine = "inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-semibold text-ink transition-colors hover:border-ink";

/** Judul bagian besar dengan garis bawah; angka di kanan = jumlah isi bagian itu. */
function SectionTitle({ children, id, count }: { children: React.ReactNode; id?: string; count?: number }) {
  return (
    <div className="mb-12">
      <Reveal className="flex items-end justify-between gap-4 pb-4">
        <h2 id={id} className="scroll-mt-24 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl">
          {children}
        </h2>
        {count !== undefined && <span className="pb-2 font-mono text-sm text-ink-soft">({count})</span>}
      </Reveal>
      <DrawLine />
    </div>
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
        <img {...optimized(images[i], "100vw")} alt={`${title} ${i + 1}`} className="max-h-full max-w-full rounded-lg object-contain" />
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

/** Deskripsi proyek dipotong 4 baris; pengunjung bisa membuka semuanya. */
function Description({ text }: { text: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const long = text.length > 280;
  return (
    <div className="flex flex-col items-start gap-2">
      <p className={`leading-relaxed text-ink-soft ${long && !open ? "line-clamp-4" : ""}`}>{text}</p>
      {long && (
        <button type="button" onClick={() => setOpen((o) => !o)} className="text-sm font-semibold text-accent underline-offset-4 hover:underline">
          {t(open ? "projects.less" : "projects.more")}
        </button>
      )}
    </div>
  );
}

/** Foto proyek bergeser sendiri tiap beberapa detik. Berhenti saat kursor di atasnya, saat tidak terlihat, atau bila pengunjung memilih kurangi gerakan. */
function Slideshow({ images, every = 3500 }: { images: string[]; every?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const run = images.length > 1 && inView && !hover && !reduce;

  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => setI((v) => (v + 1) % images.length), every);
    return () => clearInterval(id);
  }, [run, images.length, every]);

  return (
    <div ref={ref} className="absolute inset-0" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div
        className="flex h-full transition-transform duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
        style={{ transform: `translateX(-${i * 100}%)` }}
      >
        {images.map((src, n) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} {...optimized(src, "(min-width: 768px) 55vw, 100vw")} alt="" loading="lazy" className="h-full w-full shrink-0 object-cover object-top" />
        ))}
      </div>
      {images.length > 1 && (
        <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-2" aria-hidden>
          {images.map((src, n) => (
            <span key={src} className={`h-1.5 rounded-full transition-all duration-500 ${n === i ? "w-5 bg-white" : "w-1.5 bg-white/50"}`} />
          ))}
        </span>
      )}
    </div>
  );
}

function ProjectRow({ p, flip, onGallery }: { p: Project; flip: boolean; onGallery: () => void }) {
  const { t } = useLanguage();
  const images = imagesOf(p);
  const cover = images[0];

  return (
    <article className="grid items-start gap-6 md:grid-cols-[1.25fr_1fr] md:gap-12">
      <button
        type="button"
        onClick={onGallery}
        disabled={!cover}
        className={`group relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-panel ${flip ? "md:order-2" : ""}`}
        aria-label={`${t("projects.gallery")}: ${p.title}`}
      >
        {cover ? (
          <Slideshow images={images} />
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
        {p.description && <Description text={p.description} />}
        {(p.tags ?? []).length > 0 && (
          <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4">
            {(p.tags ?? []).map((tag) => (
              <li key={tag} className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft">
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
export function ProgrammingView({ projects, skills, certificates, timeline, testimonials, clientWorks = [] }: Props) {
  const { t, locale } = useLanguage();
  const [gallery, setGallery] = useState<Project | null>(null);

  // Skill dikelompokkan per bagian depan kategori admin ("Backend - Framework" masuk "Backend");
  // bagian belakangnya ("Framework") jadi keterangan kecil di petak skill.
  const other = locale === "id" ? "Lainnya" : "Other";
  const groups = Object.entries(
    skills.reduce<Record<string, { name: string; sub: string | null }[]>>((acc, s) => {
      const [head, ...rest] = (s.category ?? "").split(/\s+[-–—]\s+/);
      const key = head?.trim() || other;
      (acc[key] ??= []).push({ name: s.name, sub: rest.join(", ").trim() || null });
      return acc;
    }, {}),
  ).sort(([a], [b]) => (a === other ? 1 : b === other ? -1 : a.localeCompare(b)));

  return (
    <div id="top" data-craft="code" className="min-h-screen bg-paper text-ink">
      <SiteHeader craft="code" />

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
                  {t("hero.status")}
                </span>
                <span className="font-mono text-xs">
                  {t("home.place")}, <LocalTime />
                </span>
              </div>
              <div>
                <p className="text-xl font-medium text-ink-soft">{site.name}</p>
                <h1 className="mt-2 font-display text-[clamp(3.2rem,8vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
                  <RevealWords parts={[t("code.title")]} delay={0.1} />
                </h1>
              </div>
              <Reveal delay={0.45}>
                <p className="max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl">{t("hero.intro")}</p>
              </Reveal>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Magnetic>
                  <a href="#projects" className={btnSolid}>
                    {t("hero.cta")}
                  </a>
                </Magnetic>
                <Magnetic>
                  <a href="#contact" className={btnLine}>
                    {t("hero.contact")}
                  </a>
                </Magnetic>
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
            {/* Screenshot tiga proyek teratas, ditumpuk seperti jendela browser. */}
            {/* Editor kode mini yang bisa dimainkan. */}
            <Reveal delay={0.35} y={50} className="w-full">
              <CodeApp />
            </Reveal>
          </div>
        </section>

        {groups.length > 0 && <Marquee items={skills.slice(0, 14).map((sk) => sk.name)} icon={techIcon} />}

        {/* Proyek */}
        {projects.length > 0 && (
          <section className="border-b border-line bg-panel">
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
              <SectionTitle id="projects" count={projects.length}>{t("projects.title")}</SectionTitle>
              <div className="flex flex-col gap-24">
                {projects.map((p, i) => (
                  <Reveal key={p.id} y={60}>
                    <ProjectRow p={p} flip={i % 2 === 1} onGallery={() => setGallery(p)} />
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Bersama klien */}
        <ClientWorks items={clientWorks} craft="code" />

        {/* Skill */}
        {groups.length > 0 && (
          <section className="border-t border-line">
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
              <SectionTitle count={skills.length}>{t("skills.title")}</SectionTitle>
              <div className="flex flex-col gap-12">
                {groups.map(([group, items], gi) => (
                  <Reveal key={group} delay={(gi % 3) * 0.05} className="grid gap-4 lg:grid-cols-[13rem_1fr] lg:gap-8">
                    <div className="lg:pt-3">
                      <h3 className="font-display text-3xl font-semibold tracking-tight text-ink">{group}</h3>
                      <p className="mt-1 font-mono text-xs text-ink-soft">({items.length})</p>
                    </div>
                    {/* Grid bergaris tipis: tiap skill satu petak, logo berwarna saat disorot. */}
                    <ul className="grid grid-cols-2 border-l border-t border-line sm:grid-cols-3 xl:grid-cols-4">
                      {items.map(({ name, sub }) => (
                        <li
                          key={name}
                          className="group flex items-center gap-3 border-b border-r border-line px-4 py-4 transition-colors duration-300 hover:bg-panel"
                        >
                          {techIcon(name) ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={techIcon(name)}
                              alt=""
                              className="h-8 w-8 shrink-0 object-contain opacity-70 grayscale transition-all duration-500 group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0"
                            />
                          ) : (
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 font-display text-sm font-bold text-accent">
                              {name.slice(0, 2)}
                            </span>
                          )}
                          <span className="min-w-0">
                            <span className="block truncate font-medium text-ink">{name}</span>
                            {sub && <span className="block truncate text-xs text-ink-soft">{sub}</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                ))}
              </div>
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
                    {timeline.map((item, i) => (
                      <li key={item.id} className="group relative">
                        <Reveal delay={i * 0.06}>
                          <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-accent bg-paper transition-colors duration-300 group-hover:bg-accent" aria-hidden />
                          <p className="font-display text-2xl font-semibold tracking-tight text-accent">{item.year}</p>
                          <h3 className="mt-1 font-semibold text-ink transition-transform duration-300 group-hover:translate-x-1">{item.title}</h3>
                          {item.description && <p className="mt-1 leading-relaxed text-ink-soft">{item.description}</p>}
                        </Reveal>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {certificates.length > 0 && (
                <div>
                  <SectionTitle count={certificates.length}>{t("certs.title")}</SectionTitle>
                  <ul className="grid grid-cols-2 gap-4">
                    {certificates.map((c) => (
                      <li key={c.id}>
                        <a
                          href={c.image ?? undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-panel transition-[transform,border-color] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1.5 hover:-rotate-1 hover:border-accent"
                        >
                          {c.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img {...optimized(c.image, "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw")} alt="" loading="lazy" className="aspect-[4/3] w-full border-b border-line object-cover" />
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
      <WhatsAppButton craft="code" />

      {gallery && <Gallery title={gallery.title} images={imagesOf(gallery)} onClose={() => setGallery(null)} />}
    </div>
  );
}
