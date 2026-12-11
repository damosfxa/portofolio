"use client";

import { FaWhatsapp } from "react-icons/fa";
import { useLanguage } from "@/contexts/LanguageContext";
import { waLink } from "@/content/site";
import type { Craft } from "@/components/site/header";

/** Tombol WhatsApp melayang di pojok kanan bawah: langsung membuka chat dengan pesan pembuka. */
export function WhatsAppButton({ craft }: { craft?: Craft }) {
  const { t } = useLanguage();
  const msg = craft ? t(craft === "edit" ? "wa.msg.edit" : "wa.msg.code") : undefined;
  return (
    <a
      href={waLink(msg)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("wa.label")}
      title={t("wa.label")}
      className="group fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-[#25D366] px-4 text-[#0B2E17] shadow-[0_14px_34px_-10px_rgba(37,211,102,0.7)] transition-transform hover:-translate-y-1 print:hidden"
    >
      <FaWhatsapp className="h-6 w-6" />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap font-semibold transition-[max-width] duration-500 group-hover:max-w-[12rem] sm:inline">
        {t("wa.label")}
      </span>
    </a>
  );
}
