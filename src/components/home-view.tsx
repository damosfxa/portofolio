"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Toggles } from "@/components/site/header";
import { site } from "@/content/site";
import { BrowserStack, PhoneStack } from "@/components/site/visuals";
import { LocalTime } from "@/components/site/local-time";
import { SiteFooter } from "@/components/site/footer";
import { WhatsAppButton } from "@/components/site/wa-button";
import { Marquee, Reveal, RevealWords, Tilt } from "@/components/site/motion";
import { HeroStage } from "@/components/site/alive";

type Craft = "code" | "edit";

function Door({ craft, images }: { craft: Craft; images: (string | null)[] }) {
  const { t } = useLanguage();
  const isCode = craft === "code";
  return (
    <Link
      href={isCode ? "/programming" : "/editor"}
      data-craft={craft}
      className="group relative flex flex-1 flex-col justify-between gap-8 overflow-hidden border-line p-6 transition-[flex-grow,background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-accent/[0.07] focus-visible:bg-accent/[0.07] sm:p-10 md:hover:grow-[1.5] md:focus-visible:grow-[1.5]"
    >
      <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-[0.25] bg-accent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" aria-hidden />
      <Tilt className="flex flex-1 items-center justify-center py-2" max={12}>
        {isCode ? (
          <div className="w-full max-w-[19rem] transition-transform duration-700 group-hover:scale-[1.06]">
            <BrowserStack images={images} size="sm" />
          </div>
        ) : (
          <div className="w-full max-w-[19rem] transition-transform duration-700 group-hover:scale-[1.06]">
            <PhoneStack />
          </div>
        )}
      </Tilt>
      <div className="flex flex-col gap-4">
        <h2 className="font-display text-5xl font-semibold leading-[0.92] tracking-[-0.04em] text-ink transition-transform duration-700 group-hover:translate-x-2 sm:text-7xl">
          {t(isCode ? "nav.code" : "nav.edit")}
        </h2>
        <p className="max-w-sm text-lg leading-relaxed text-ink-soft">{t(isCode ? "home.code.desc" : "home.edit.desc")}</p>
        <span className="mt-2 inline-flex items-center gap-2 self-start rounded-full bg-accent px-5 py-2.5 font-semibold text-on-accent">
          {t(isCode ? "home.code.cta" : "home.edit.cta")}
          <span className="inline-block transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-1" aria-hidden>
            ↗
          </span>
        </span>
      </div>
    </Link>
  );
}

/** Beranda: kalimat pembuka besar (dengan pratinjau yang mengikuti kursor), pita layanan, dua pintu. */
export function HomeView({ images }: { images: (string | null)[] }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<Craft | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 20 });
  const y = useSpring(my, { stiffness: 180, damping: 20 });

  const word = (craft: Craft, label: string) => (
    <Link
      key={craft}
      href={craft === "code" ? "/programming" : "/editor"}
      data-craft={craft}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        // Mulai tepat di posisi kursor supaya pratinjau tidak "terbang" dari pojok layar.
        mx.jump(e.clientX);
        my.jump(e.clientY);
        x.jump(e.clientX);
        y.jump(e.clientY);
        setHover(craft);
      }}
      onPointerMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
      onPointerLeave={() => setHover(null)}
      className="group/w relative text-accent"
    >
      {label}
      <span
        className="absolute inset-x-0 bottom-[0.06em] h-[0.06em] origin-right bg-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/w:scale-x-0"
        aria-hidden
      />
    </Link>
  );

  return (
    <div
      id="top"
      className="relative flex min-h-[100dvh] flex-col overflow-x-clip bg-paper text-ink"
      onPointerMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
    >
      <div className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[70vh]" aria-hidden />
      <motion.header
        initial={reduce ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="sticky top-0 z-30 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-transparent bg-paper/80 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8"
      >
        <span className="justify-self-start font-display text-lg font-bold tracking-tight">{site.initials}</span>
        <p className="hidden font-mono text-xs text-ink-soft sm:block">
          {t("home.place")}, <LocalTime />
        </p>
        <div className="col-start-3 justify-self-end">
          <Toggles />
        </div>
      </motion.header>

      <main className="relative flex flex-1 flex-col">
        <section className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-20">
          <div className="absolute -right-16 top-[13rem] hidden xl:block">
            <HeroStage images={images} />
          </div>
          <h1 className="relative z-10 max-w-[16ch] font-display text-[clamp(2.6rem,7.4vw,6.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            <RevealWords
              parts={[
                site.name,
                t("home.s.a"),
                word("code", t("home.s.code")),
                t("home.s.b"),
                word("edit", `${t("home.s.edit")}.`),
              ]}
              delay={0.05}
            />
          </h1>
          <Reveal delay={0.9} className="mt-8">
            <p className="max-w-md text-lg leading-relaxed text-ink-soft">{t("home.intro")}</p>
          </Reveal>
        </section>

        <Marquee items={[t("hero.s1"), t("edit.s1"), t("hero.s2"), t("edit.s2"), t("hero.s3"), t("edit.s4")]} />

        <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
          <Reveal y={60}>
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel md:min-h-[34rem] md:flex-row [&>a+a]:border-t md:[&>a+a]:border-l md:[&>a+a]:border-t-0">
              <Door craft="code" images={images} />
              <Door craft="edit" images={[]} />
            </div>
          </Reveal>
        </div>
      </main>

      <SiteFooter />
      <WhatsAppButton />

      {/* Pratinjau kecil yang mengikuti kursor saat menyorot kata "aplikasi web" / "video". */}
      <AnimatePresence>
        {hover && !reduce && (
          <motion.div
            key={hover}
            data-craft={hover}
            className="pointer-events-none fixed left-0 top-0 z-50 hidden md:block"
            style={{ x, y }}
            initial={{ opacity: 0, scale: 0.4, rotate: -12 }}
            animate={{ opacity: 1, scale: 1, rotate: hover === "code" ? 4 : -6 }}
            exit={{ opacity: 0, scale: 0.4, rotate: 12 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            <div className="translate-x-6 translate-y-6">
              {hover === "code" ? (
                <div className="w-72">
                  <BrowserStack images={images} size="sm" />
                </div>
              ) : (
                <div className="w-72">
                  <PhoneStack />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
