"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { site } from "@/content/site";

export type Craft = "code" | "edit";

const iconBtn =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-line px-2 text-xs sm:h-9 sm:min-w-9 sm:px-2.5 sm:text-sm font-semibold text-ink transition-colors hover:border-ink";

/** Tombol bahasa dan tema, dipakai di semua halaman publik. */
export function Toggles() {
  const { t, locale, setLocale } = useLanguage();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // Tema baru diketahui setelah mount; sebelum itu ikon disembunyikan supaya tidak berkedip.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <button onClick={() => setLocale(locale === "id" ? "en" : "id")} className={iconBtn} aria-label={t("nav.language")}>
        {locale === "id" ? "EN" : "ID"}
      </button>
      <button onClick={() => setTheme(dark ? "light" : "dark")} className={iconBtn} aria-label={t("nav.theme")} title={t("nav.theme")}>
        {mounted ? dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" /> : <span className="h-4 w-4" />}
      </button>
    </div>
  );
}

/** Bilah atas halaman Programming dan Editor, dengan sakelar pindah halaman. */
export function SiteHeader({ craft }: { craft: Craft }) {
  const { t } = useLanguage();
  const tab = (to: Craft) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors sm:px-4 sm:text-sm ${
      craft === to ? "bg-accent text-on-accent" : "text-ink-soft hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-md print:hidden">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6 lg:px-8">
        <Link href="/" className="justify-self-start font-display text-lg font-bold tracking-tight text-ink" aria-label={t("nav.home")}>
          <span className="sm:hidden">{site.initials}</span>
          <span className="hidden sm:inline">{site.name}</span>
        </Link>
        <nav className="flex shrink-0 items-center rounded-full border border-line bg-panel p-1" aria-label="Portfolio">
          <Link href="/programming" className={tab("code")} aria-current={craft === "code" ? "page" : undefined}>
            {t("nav.code")}
          </Link>
          <Link href="/editor" className={tab("edit")} aria-current={craft === "edit" ? "page" : undefined}>
            {t("nav.edit")}
          </Link>
        </nav>
        <div className="justify-self-end">
          <Toggles />
        </div>
      </div>
    </header>
  );
}
