"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { Toggles } from "@/components/site/header";
import { site } from "@/content/site";

/** Gambar kecil sisi Programming: baris kode abstrak dengan indentasi. */
function CodeMark() {
  const rows: [number, number][] = [
    [0, 46], [12, 70], [24, 38], [24, 58], [12, 30], [0, 22],
  ];
  return (
    <svg viewBox="0 0 120 72" className="h-16 w-28 text-code" aria-hidden>
      {rows.map(([x, w], i) => (
        <rect key={i} x={x} y={i * 12} width={w} height={6} rx={3} fill="currentColor" opacity={i === 2 ? 1 : 0.35} />
      ))}
    </svg>
  );
}

/** Gambar kecil sisi Editor: penggaris timeline, dua klip, dan playhead. */
function EditMark() {
  return (
    <svg viewBox="0 0 120 72" className="h-16 w-28 text-edit" aria-hidden>
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={i * 10} y={0} width={1.5} height={i % 4 === 0 ? 10 : 5} fill="currentColor" opacity={0.45} />
      ))}
      <rect x={0} y={22} width={52} height={18} rx={3} fill="currentColor" opacity={0.35} />
      <rect x={56} y={22} width={64} height={18} rx={3} fill="currentColor" opacity={0.35} />
      <rect x={14} y={46} width={80} height={10} rx={3} fill="currentColor" opacity={0.2} />
      <rect x={70} y={14} width={2} height={50} fill="currentColor" />
      <path d="M66 12h10l-5 6z" fill="currentColor" />
    </svg>
  );
}

function Door({ craft }: { craft: "code" | "edit" }) {
  const { t } = useLanguage();
  const isCode = craft === "code";
  return (
    <Link
      href={isCode ? "/programming" : "/editor"}
      data-craft={craft}
      className="group relative flex flex-1 flex-col justify-between gap-10 overflow-hidden border-line p-6 transition-[flex-grow,background-color] duration-500 ease-out hover:bg-accent/[0.07] focus-visible:bg-accent/[0.07] sm:p-10 md:hover:grow-[1.35] md:focus-visible:grow-[1.35]"
    >
      <span className="absolute inset-x-0 top-0 h-1 bg-accent" aria-hidden />
      {isCode ? <CodeMark /> : <EditMark />}
      <div className="flex flex-col gap-4">
        <h2 className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-ink sm:text-6xl lg:text-7xl">
          {t(isCode ? "nav.code" : "nav.edit")}
        </h2>
        <p className="max-w-sm text-lg leading-relaxed text-ink-soft">{t(isCode ? "home.code.desc" : "home.edit.desc")}</p>
        <span className="mt-2 inline-flex self-start rounded-full bg-accent px-5 py-2.5 font-semibold text-on-accent">
          {t(isCode ? "home.code.cta" : "home.edit.cta")}
        </span>
      </div>
    </Link>
  );
}

/** Beranda: nama, satu kalimat pengantar, lalu dua pintu ke halaman Programming dan Editor. */
export function HomeView() {
  const { t } = useLanguage();
  return (
    <div id="top" className="flex min-h-[100dvh] flex-col bg-paper text-ink">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <span className="font-display text-lg font-bold tracking-tight">{site.initials}</span>
        <Toggles />
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-6 sm:px-6">
        <div className="flex flex-col gap-5 py-10 sm:py-14 md:flex-row md:items-end md:justify-between">
          <h1 className="font-display text-[clamp(3rem,10vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.03em]">
            {site.name.split(" ").map((w) => (
              <span key={w} className="block">
                {w}
              </span>
            ))}
          </h1>
          <div className="flex max-w-sm flex-col gap-2 md:pb-3 md:text-right">
            <p className="text-lg leading-relaxed text-ink-soft">{t("home.intro")}</p>
            <p className="text-sm font-semibold text-ink">{t("home.place")}</p>
          </div>
        </div>

        <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-panel md:flex-row [&>a+a]:border-t md:[&>a+a]:border-l md:[&>a+a]:border-t-0">
          <Door craft="code" />
          <Door craft="edit" />
        </div>
      </main>
    </div>
  );
}
