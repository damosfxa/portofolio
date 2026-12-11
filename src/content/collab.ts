// Teks dua bahasa yang terlalu panjang untuk LanguageContext: langkah kerja sama dan cara mengedit.
// Testimoni diisi lewat Admin → Testimoni.

export type Line = { id: string; en: string };
const L = (id: string, en: string): Line => ({ id, en });

type Step = { title: Line; desc: Line };

/** Langkah kerja sama untuk proyek programming, dari kontak pertama sampai serah terima. */
export const CODE_WORKFLOW: Step[] = [
  {
    title: L("Konsultasi", "Consultation"),
    desc: L("Ceritakan kebutuhanmu lewat chat. Gratis, tanpa komitmen.", "Tell me what you need over chat. Free, no commitment."),
  },
  {
    title: L("Penawaran", "Proposal"),
    desc: L("Kamu dapat rincian fitur, biaya, dan jadwal tertulis sebelum mulai.", "You get the features, cost, and schedule in writing before we start."),
  },
  {
    title: L("Pengerjaan", "Build"),
    desc: L("Setelah sepakat, aplikasi langsung dikerjakan.", "Once we agree, the work starts right away."),
  },
  {
    title: L("Update rutin", "Regular updates"),
    desc: L("Lihat progres dan coba demonya setiap minggu.", "See the progress and try the demo every week."),
  },
  {
    title: L("Revisi", "Revisions"),
    desc: L("Masukanmu diperbaiki sampai sesuai kebutuhan.", "Your feedback is applied until it fits your needs."),
  },
  {
    title: L("Serah terima", "Handover"),
    desc: L("Aplikasi online dan dibantu setelahnya.", "The app goes live, with support afterwards."),
  },
];

/** Langkah kerja sama untuk proyek editing. */
export const EDIT_WORKFLOW: Step[] = [
  {
    title: L("Brief", "Brief"),
    desc: L("Kirim video mentah, tujuan video, dan platform tempat diunggah.", "Send the raw footage, the goal of the video, and where it will be posted."),
  },
  {
    title: L("Rencana potongan", "Cut plan"),
    desc: L("Saya kirim daftar bagian yang akan diambil sebelum mulai mengedit.", "I send the list of parts I plan to use before I start editing."),
  },
  {
    title: L("Draf pertama", "First draft"),
    desc: L("Kamu menerima draf untuk ditonton dan diberi catatan.", "You get a draft to watch and comment on."),
  },
  {
    title: L("Revisi", "Revisions"),
    desc: L("Catatanmu diperbaiki sampai pas.", "Your notes are applied until it feels right."),
  },
  {
    title: L("File akhir", "Final file"),
    desc: L("Video siap unggah sesuai ukuran platform, beserta cover bila perlu.", "A ready-to-post video in the platform's size, with a cover if needed."),
  },
];

/** Prinsip mengedit yang ditampilkan di halaman Editor (bukan urutan, jadi tanpa nomor). */
export const EDIT_PRINCIPLES: Step[] = [
  {
    title: L("Detik pertama menentukan", "The first second decides"),
    desc: L(
      "Pembuka langsung masuk ke kalimat yang paling menarik, supaya penonton berhenti scroll.",
      "The opening goes straight to the most gripping line, so viewers stop scrolling.",
    ),
  },
  {
    title: L("Tidak terasa lompat-lompat", "No choppy jumps"),
    desc: L(
      "Saya ambil satu bagian bicara yang utuh, bukan potongan yang dijahit sampai kehilangan konteks.",
      "I keep one whole stretch of talk instead of stitching fragments until the context is lost.",
    ),
  },
  {
    title: L("Teks sempat terbaca", "Text you can actually read"),
    desc: L(
      "Subtitle dan judul tampil cukup lama dan tidak tertutup tombol TikTok atau Reels.",
      "Subtitles and titles stay on screen long enough and clear of the TikTok or Reels buttons.",
    ),
  },
  {
    title: L("Gaya mengikuti isi", "Style follows the content"),
    desc: L(
      "Tiap video dirancang dari isinya sendiri, bukan satu templat untuk semua.",
      "Each video is designed from its own content, not one template for everything.",
    ),
  },
];
