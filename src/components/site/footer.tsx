"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { site } from "@/content/site";

export function SiteFooter() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-line print:hidden">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-ink-soft sm:px-6">
        <p>
          © {new Date().getFullYear()} {site.name}, {t("home.place")}
        </p>
        <a href="#top" className="font-semibold text-ink hover:text-accent">
          {t("footer.top")}
        </a>
      </div>
    </footer>
  );
}
