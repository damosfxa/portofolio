"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { FaGithub, FaLinkedin, FaWhatsapp } from "react-icons/fa";
import { useLanguage } from "@/contexts/LanguageContext";
import { site, waLink } from "@/content/site";
import type { Craft } from "@/components/site/header";

type Status = "idle" | "submitting" | "success" | "error";

const field =
  "w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-ink placeholder:text-ink-soft/70 transition-colors focus:border-accent focus:outline-none";

/** Bagian kontak: email langsung dan formulir pesan (dikirim lewat Web3Forms ke email Rizky). */
export function ContactSection({ craft }: { craft: Craft }) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("submitting");
    const data = Object.fromEntries(new FormData(form));
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "6e025e64-3551-48da-8bfe-90f88860d2ff";
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          name: data.name,
          email: data.email,
          message: data.message,
          subject: `Pesan portofolio (${craft === "edit" ? "editor" : "programming"}) dari ${data.name}`,
          from_name: "Portofolio",
        }),
      });
      const result = await response.json();
      if (result.success) {
        form.reset();
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="invert-scope scroll-mt-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pb-12 pt-24 sm:px-6 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <div className="flex flex-col gap-6">
          <h2 className="font-display text-[clamp(3rem,9vw,7.5rem)] font-semibold leading-[0.9] tracking-[-0.045em] text-ink">{t("contact.title")}</h2>
          <p className="max-w-md text-lg leading-relaxed text-ink-soft">{t(craft === "edit" ? "contact.lead.edit" : "contact.lead.code")}</p>
          <a
            href={`mailto:${site.email}`}
            className="inline-flex items-center gap-3 self-start text-lg font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:decoration-4"
          >
            <Mail className="h-5 w-5 text-accent" /> {site.email}
          </a>
          <a
            href={waLink(t(craft === "edit" ? "wa.msg.edit" : "wa.msg.code"))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 self-start rounded-full bg-[#25D366] px-5 py-2.5 font-semibold text-[#0B2E17] transition-transform hover:-translate-y-0.5"
          >
            <FaWhatsapp className="h-5 w-5" /> {t("wa.label")}
          </a>
          <div className="flex gap-3">
            <a href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="rounded-full border border-line p-2.5 text-ink transition-colors hover:border-ink">
              <FaGithub className="h-5 w-5" />
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="rounded-full border border-line p-2.5 text-ink transition-colors hover:border-ink">
              <FaLinkedin className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-panel p-6 sm:p-8">
          {status === "success" ? (
            <div className="flex min-h-64 flex-col items-start justify-center gap-3" role="status">
              <p className="font-display text-2xl font-bold text-ink">{t("contact.sent")}</p>
              <p className="text-ink-soft">{t("contact.sentDesc")}</p>
              <button onClick={() => setStatus("idle")} className="mt-2 font-semibold text-accent underline underline-offset-4">
                {t("contact.sendAnother")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                {t("contact.name")}
                <input name="name" required autoComplete="name" className={field} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                {t("contact.email")}
                <input name="email" type="email" required autoComplete="email" className={field} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                {t("contact.message")}
                <textarea name="message" required rows={5} className={`${field} resize-y`} />
              </label>
              {/* Jebakan bot Web3Forms: dibiarkan kosong oleh manusia. */}
              <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} aria-hidden />
              {status === "error" && (
                <p className="text-sm font-semibold text-[#FF8FA6]" role="alert">
                  {t("contact.error")}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "submitting"}
                className="self-start rounded-full bg-accent px-6 py-3 font-semibold text-on-accent transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {status === "submitting" ? t("contact.sending") : t("contact.send")}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
