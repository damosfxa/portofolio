"use client";

import { optimized } from "@/lib/img";
import { ArrowUpRight, Quote } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { parseVideo } from "@/lib/video";
import { DrawLine, Reveal } from "@/components/site/motion";
import type { ClientWork } from "@/lib/types";

/** Media karya: file video diputar tanpa suara, link YouTube/Drive memakai sampulnya, selain itu dianggap gambar. */
function Media({ src, vertical }: { src: string; vertical: boolean }) {
  const v = parseVideo(src);
  const cls = "absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]";
  if (v.kind === "file") return <video src={src} autoPlay muted loop playsInline preload="metadata" className={cls} />;
  const img = v.kind === "embed" ? v.thumb : src;
  if (!img) return <span className="absolute inset-0 bg-gradient-to-br from-accent/30 to-ink/30" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...optimized(img, vertical ? "288px" : "(min-width: 768px) 55vw, 100vw")} alt="" loading="lazy" className={`${cls} ${vertical ? "" : "object-top"}`} />;
}

function Item({ w, craft, flip }: { w: ClientWork; craft: "code" | "edit"; flip: boolean }) {
  const { t } = useLanguage();
  const vertical = craft === "edit";
  return (
    <article className={`grid items-center gap-8 md:gap-12 ${vertical ? "md:grid-cols-[minmax(0,18rem)_1fr]" : "md:grid-cols-[1.2fr_1fr]"}`}>
      {w.media && (
        <a
          href={w.link || w.media}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t("clients.open")}: ${w.title}`}
          className={`group relative block overflow-hidden rounded-2xl border border-line bg-panel ${vertical ? "mx-auto aspect-[9/16] w-full max-w-[18rem]" : "aspect-[16/10]"} ${flip ? "md:order-2" : ""}`}
        >
          <Media src={w.media} vertical={vertical} />
        </a>
      )}

      <div className={`flex flex-col gap-5 ${w.media ? "" : "md:col-span-2"}`}>
        <div className="flex items-center gap-3">
          {w.client_logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img {...optimized(w.client_logo, "48px")} alt="" className="h-11 w-11 rounded-full border border-line bg-paper object-cover" />
          )}
          <div>
            <p className="font-semibold text-ink">{w.client}</p>
            {(w.client_role || w.year) && (
              <p className="text-sm text-ink-soft">{[w.client_role, w.year].filter(Boolean).join(", ")}</p>
            )}
          </div>
        </div>

        <h3 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">{w.title}</h3>
        {w.summary && <p className="max-w-xl leading-relaxed text-ink-soft">{w.summary}</p>}

        {w.result && (
          <p className="max-w-xl border-l-2 border-accent pl-4 text-lg font-semibold leading-snug text-ink">{w.result}</p>
        )}

        {w.quote && (
          <blockquote className="flex max-w-xl gap-3 rounded-xl bg-panel p-4 text-ink-soft">
            <Quote className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
            <p className="italic leading-relaxed">{w.quote}</p>
          </blockquote>
        )}

        {w.link && (
          <a
            href={w.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 self-start font-semibold text-accent underline-offset-4 hover:underline"
          >
            {t("clients.open")} <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
      </div>
    </article>
  );
}

/** Bagian "Bersama klien": karya nyata untuk klien, lengkap dengan hasil dan kata-kata klien. Tidak tampil bila kosong. */
export function ClientWorks({ items, craft }: { items: ClientWork[]; craft: "code" | "edit" }) {
  const { t } = useLanguage();
  if (items.length === 0) return null;
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-14">
          <Reveal className="flex items-end justify-between gap-4 pb-4">
            <div className="flex flex-col gap-3">
              <h2 id="clients" className="scroll-mt-24 font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl">
                {t("clients.title")}
              </h2>
              <p className="max-w-xl text-lg leading-relaxed text-ink-soft">{t(craft === "edit" ? "clients.lead.edit" : "clients.lead.code")}</p>
            </div>
            <span className="pb-2 font-mono text-sm text-ink-soft">({items.length})</span>
          </Reveal>
          <DrawLine />
        </div>
        <div className="flex flex-col gap-24">
          {items.map((w, i) => (
            <Reveal key={w.id} y={60}>
              <Item w={w} craft={craft} flip={i % 2 === 1} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
