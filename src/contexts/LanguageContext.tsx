"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Locale = "id" | "en";

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const translations = {
  id: {
    // Bilah atas
    "nav.home": "Beranda",
    "nav.code": "Programming",
    "nav.edit": "Video editor",
    "nav.language": "Ganti bahasa",
    "nav.theme": "Ganti tema terang atau gelap",
    // Beranda
    "home.intro": "Saya mengerjakan dua hal: membangun aplikasi web dan mengedit video pendek. Pilih karya yang ingin kamu lihat.",
    "home.place": "Sleman, Yogyakarta",
    "home.code.desc": "Aplikasi web, dashboard admin, dan sistem yang merapikan pekerjaan manual di bisnis.",
    "home.code.cta": "Lihat karya programming",
    "home.edit.desc": "Video pendek vertikal untuk TikTok, Reels, dan Shorts: klip podcast, video promosi, dan motion graphic.",
    "home.edit.cta": "Lihat karya editing",
    // Programming
    "code.title": "Fullstack developer",
    "hero.role": "Fullstack developer di Sleman, Yogyakarta",
    "hero.intro": "Saya membangun aplikasi web dari ujung ke ujung: database, API, sampai tampilan yang dipakai orang setiap hari. Saya senang mengubah pekerjaan manual yang ribet jadi sistem yang rapi dan mudah dipakai.",
    "hero.s1": "Website & aplikasi web",
    "hero.s2": "Dashboard admin",
    "hero.s3": "Sistem stok & inventaris",
    "hero.s4": "API & database",
    "hero.status": "Terbuka untuk kerja full-time dan freelance",
    "hero.cta": "Lihat proyek",
    "hero.contact": "Hubungi saya",
    "hero.cv": "Unduh CV",
    "hero.quick": "Versi ringkas",
    "projects.title": "Proyek",
    "projects.live": "Buka demo",
    "projects.code": "Lihat kode",
    "projects.private": "Kode privat milik klien",
    "projects.privateHint": "Kode ini milik klien, jadi tidak dipublikasikan. Bisa ditunjukkan saat interview.",
    "projects.gallery": "Lihat gambar",
    "projects.close": "Tutup",
    "projects.prev": "Gambar sebelumnya",
    "projects.next": "Gambar berikutnya",
    "skills.title": "Skill dan alat",
    "certs.title": "Sertifikat",
    "certs.journey": "Perjalanan",
    // Editor
    "edit.title": "Video editor",
    "edit.role": "Video editor untuk konten pendek",
    "edit.intro": "Saya mengedit video pendek vertikal untuk TikTok, Instagram Reels, dan YouTube Shorts. Mulai dari memotong podcast panjang jadi klip yang utuh, menambah teks yang enak dibaca, sampai video promosi dengan motion graphic.",
    "edit.s1": "Klip podcast & wawancara",
    "edit.s2": "Video promosi produk",
    "edit.s3": "Teks & subtitle animasi",
    "edit.s4": "Motion graphic",
    "edit.status": "Terbuka untuk proyek editing freelance",
    "edit.cta": "Lihat video",
    "edit.works": "Hasil edit",
    "edit.empty": "Contoh video sedang disiapkan. Kalau ingin melihat contoh sekarang, kirim pesan dan saya kirimkan lewat chat.",
    "edit.play": "Putar",
    "edit.source": "Buka di aplikasi aslinya",
    "edit.approach": "Cara saya mengedit",
    // Kontak dan kerja sama
    "contact.title": "Kontak",
    "contact.flow": "Cara kerja sama",
    "contact.testi": "Kata mereka",
    "contact.lead.code": "Paling cepat lewat email. Untuk proyek freelance, ceritakan singkat kebutuhan dan tenggat waktunya.",
    "contact.lead.edit": "Ceritakan jenis video, jumlah klip, dan tenggatnya. Link video mentah bisa dikirim lewat email.",
    "contact.name": "Nama",
    "contact.email": "Email",
    "contact.message": "Pesan",
    "contact.send": "Kirim pesan",
    "contact.sending": "Mengirim...",
    "contact.sent": "Pesan terkirim",
    "contact.sentDesc": "Terima kasih, saya akan membalas secepatnya.",
    "contact.sendAnother": "Kirim pesan lain",
    "contact.error": "Pesan gagal terkirim. Coba lagi, atau kirim email langsung.",
    "footer.top": "Kembali ke atas",
    // Versi ringkas
    "resume.back": "Kembali ke portofolio",
    "resume.print": "Cetak / PDF",
    "resume.services": "Layanan",
    "resume.experience": "Pengalaman",
    "resume.projects": "Proyek",
    "resume.skills": "Skill",
    "resume.certs": "Sertifikat",
    "resume.demo": "Demo",
    "resume.code": "Kode",
  },
  en: {
    // Top bar
    "nav.home": "Home",
    "nav.code": "Programming",
    "nav.edit": "Video editor",
    "nav.language": "Change language",
    "nav.theme": "Switch light or dark theme",
    // Home
    "home.intro": "I do two things: I build web applications and I edit short videos. Pick the work you want to see.",
    "home.place": "Sleman, Yogyakarta",
    "home.code.desc": "Web apps, admin dashboards, and systems that tidy up manual work in a business.",
    "home.code.cta": "See programming work",
    "home.edit.desc": "Vertical short videos for TikTok, Reels, and Shorts: podcast clips, promo videos, and motion graphics.",
    "home.edit.cta": "See editing work",
    // Programming
    "code.title": "Fullstack developer",
    "hero.role": "Fullstack developer in Sleman, Yogyakarta",
    "hero.intro": "I build web applications end to end: the database, the API, and the screens people use every day. I enjoy turning messy manual work into tidy systems that are easy to use.",
    "hero.s1": "Websites & web apps",
    "hero.s2": "Admin dashboards",
    "hero.s3": "Stock & inventory systems",
    "hero.s4": "APIs & databases",
    "hero.status": "Available for full-time and freelance work",
    "hero.cta": "See projects",
    "hero.contact": "Contact me",
    "hero.cv": "Download CV",
    "hero.quick": "Quick view",
    "projects.title": "Projects",
    "projects.live": "Open demo",
    "projects.code": "View code",
    "projects.private": "Private, client-owned code",
    "projects.privateHint": "This code belongs to the client, so it is not public. Happy to walk through it in an interview.",
    "projects.gallery": "See images",
    "projects.close": "Close",
    "projects.prev": "Previous image",
    "projects.next": "Next image",
    "skills.title": "Skills and tools",
    "certs.title": "Certificates",
    "certs.journey": "Journey",
    // Editor
    "edit.title": "Video editor",
    "edit.role": "Video editor for short-form content",
    "edit.intro": "I edit vertical short videos for TikTok, Instagram Reels, and YouTube Shorts. From cutting long podcasts into clips that stay whole, to adding text that is easy to read, to promo videos with motion graphics.",
    "edit.s1": "Podcast & interview clips",
    "edit.s2": "Product promo videos",
    "edit.s3": "Animated text & subtitles",
    "edit.s4": "Motion graphics",
    "edit.status": "Available for freelance editing projects",
    "edit.cta": "See videos",
    "edit.works": "Edited videos",
    "edit.empty": "Sample videos are being prepared. If you want to see samples now, send a message and I will share them over chat.",
    "edit.play": "Play",
    "edit.source": "Open in the original app",
    "edit.approach": "How I edit",
    // Contact and collaboration
    "contact.title": "Contact",
    "contact.flow": "How we'll work together",
    "contact.testi": "What people say",
    "contact.lead.code": "Email is the fastest way to reach me. For freelance work, include a short brief and your timeline.",
    "contact.lead.edit": "Tell me the type of video, how many clips, and your deadline. You can email links to the raw footage.",
    "contact.name": "Name",
    "contact.email": "Email",
    "contact.message": "Message",
    "contact.send": "Send message",
    "contact.sending": "Sending...",
    "contact.sent": "Message sent",
    "contact.sentDesc": "Thanks, I will reply soon.",
    "contact.sendAnother": "Send another message",
    "contact.error": "The message could not be sent. Please try again, or email me directly.",
    "footer.top": "Back to top",
    // Quick view
    "resume.back": "Back to portfolio",
    "resume.print": "Print / PDF",
    "resume.services": "Services",
    "resume.experience": "Experience",
    "resume.projects": "Projects",
    "resume.skills": "Skills",
    "resume.certs": "Certificates",
    "resume.demo": "Demo",
    "resume.code": "Code",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("id");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("rr_locale");
      // Dibaca setelah mount supaya HTML dari server dan klien tetap sama saat hidrasi.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved === "en" || saved === "id") setLocale(saved);
    } catch {
      // localStorage tidak tersedia (mode privat, dll). Pakai default.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const handleSetLocale = (newLocale: Locale) => {
    setLocale(newLocale);
    try {
      localStorage.setItem("rr_locale", newLocale);
    } catch {
      // Abaikan jika storage diblokir.
    }
  };

  const t = (key: string): string => {
    return translations[locale][key as keyof typeof translations["id"]] || key;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale: handleSetLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
