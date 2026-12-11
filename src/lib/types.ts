export type Project = {
  id: number;
  title: string;
  description: string | null;
  category: string | null;
  tags: string[] | null;
  thumbnail: string | null;
  link: string | null;
  github: string | null;
  sort: number | null;
  /** Gambar tambahan isi aplikasi (diunggah lewat Admin). */
  gallery?: string[] | null;
  /** Repo tidak publik (misalnya milik klien): tombol kode diganti label "Kode privat". */
  code_private?: boolean | null;
};

/** Hasil edit video untuk halaman Editor (tabel video_works, diisi lewat Admin → Video). */
export type VideoWork = {
  id: number;
  title: string;
  description: string | null;
  /** Misalnya "Klip podcast" atau "Video promosi". */
  category: string | null;
  /** Link YouTube, TikTok, Instagram, Google Drive, atau file video (.mp4) yang diunggah. */
  video_url: string;
  thumbnail: string | null;
  /** "9:16" (vertikal, default) atau "16:9" (horizontal). */
  aspect: string | null;
  tools: string[] | null;
  sort: number | null;
};

export type Skill = {
  id: number;
  name: string;
  category: string | null;
  sort: number | null;
};

export type Certificate = {
  id: number;
  title: string;
  image: string | null;
  sort: number | null;
};

export type TimelineItem = {
  id: number;
  year: string | null;
  title: string;
  description: string | null;
  sort: number | null;
};

export type TestimonialItem = {
  id: number;
  /** Kutipan dalam bahasa Indonesia; versi Inggris opsional (kosong = pakai versi Indonesia). */
  quote: string;
  quote_en: string | null;
  name: string;
  role: string | null;
  role_en: string | null;
  link: string | null;
  sort: number | null;
};

export type InvoiceItem = { desc: string; qty: number; price: number };

export type Invoice = {
  id: number;
  /** Contoh: INV/2026/10/001 */
  number: string;
  client: string;
  project: string | null;
  kind: "dp" | "pelunasan" | "lainnya";
  items: InvoiceItem[];
  discount: number;
  issued_at: string;
  due_at: string | null;
  status: "belum" | "lunas";
  paid_at: string | null;
  notes: string | null;
};

/** Template balasan chat untuk klien (tabel reply_templates, khusus admin). */
export type ReplyTemplate = { id: number; grp: string; title: string; body: string; note: string | null; sort: number | null };

export type LeadStatus = "baru" | "dikirim" | "dibalas" | "deal" | "tidak_tertarik" | "lewati";

/** Calon klien hasil Agent Cari Klien (tabel leads, khusus admin). */
export type Lead = {
  id: number;
  place_id: string;
  name: string;
  category: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  maps_url: string | null;
  instagram: string | null;
  source_url: string | null;
  rating: number | null;
  reviews: number | null;
  query: string | null;
  fit_score: number | null;
  fit_reason: string | null;
  observations: string[] | null;
  problem: string | null;
  offer: string | null;
  message: string | null;
  status: LeadStatus;
  next_follow_up: string | null;
  notes: string | null;
  created_at: string;
};

/** Karya bersama klien (tabel client_works, diisi lewat Admin → Klien). */
export type ClientWork = {
  id: number;
  /** "code" tampil di halaman Programming, "edit" di halaman Editor. */
  craft: "code" | "edit";
  client: string;
  /** Misalnya "Pemilik toko" atau "Tim marketing". */
  client_role: string | null;
  client_logo: string | null;
  title: string;
  /** Apa yang dikerjakan. */
  summary: string | null;
  /** Hasil untuk klien, misalnya "Stok cocok 100% tiap akhir bulan". */
  result: string | null;
  /** Gambar, file video, atau link YouTube/TikTok/Drive. */
  media: string | null;
  link: string | null;
  /** Kata-kata klien. */
  quote: string | null;
  year: string | null;
  sort: number | null;
};
