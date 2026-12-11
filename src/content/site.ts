// Data identitas yang dipakai di halaman utama.
// Setiap nilai di sini sengaja hanya ditampilkan di satu tempat.
export const site = {
  name: "Rizky Rhamadani",
  initials: "RR",
  email: "ryzkirham@gmail.com",
  github: "https://github.com/damosfxa",
  linkedin: "https://www.linkedin.com/in/rizky-rhamadani-/",
  // Nomor WhatsApp format internasional (0851... jadi 62851...), dipakai untuk link wa.me.
  whatsapp: "6285111601910",
  // CV per bahasa (file di folder public). Versi ini tanpa nomor HP karena bisa diunduh siapa saja;
  // versi lengkap untuk melamar ada di CODINGAN/bisnis/cv (di luar repo).
  // Bila null, tombol CV tidak ditampilkan.
  cv: {
    id: "/assets/cv/cv-rizky-rhamadani-id.pdf",
    en: "/assets/cv/cv-rizky-rhamadani-en.pdf",
  } as Record<"id" | "en", string> | null,
  // Foto profil untuk hero, misalnya "/assets/images/profile.jpg". Null = tanpa foto.
  photo: null as string | null,
};

// Thumbnail cadangan untuk proyek yang kolom thumbnail-nya kosong di admin.
// Kunci = URL demo proyek. Gambar diambil dari demo live masing-masing.
export const fallbackThumbnails: Record<string, string> = {
  "https://celo-skincare.vercel.app": "/assets/images/projects/celo-skincare.jpg",
};

/** Link chat WhatsApp dengan pesan pembuka yang sudah terisi. */
export function waLink(text?: string) {
  return `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
