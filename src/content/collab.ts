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
    desc: L("Kirim file video atau link Google Drive, tujuan videonya, dan contoh gaya edit yang kamu suka.", "Send the video files or a Google Drive link, the goal of the video, and examples of the editing style you like."),
  },
  {
    title: L("Rencana edit", "Edit plan"),
    desc: L("Saya kirim gambaran alur, gaya, dan musik sebelum mulai mengedit.", "I share the outline, style, and music before I start editing."),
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
    desc: L("Video siap tayang dalam resolusi yang dibutuhkan, biasanya landscape untuk YouTube.", "A finished video in the resolution you need, usually landscape for YouTube."),
  },
];

/** Prinsip mengedit yang ditampilkan di halaman Editor (bukan urutan, jadi tanpa nomor). */
export const EDIT_PRINCIPLES: Step[] = [
  {
    title: L("Cerita yang mengalir", "A story that flows"),
    desc: L(
      "Rekamanmu saya susun jadi alur yang runtut, dan bagian yang tidak perlu saya buang.",
      "I arrange your recordings into a clear flow and cut out what is not needed.",
    ),
  },
  {
    title: L("Potongan yang tidak terasa", "Cuts you don't notice"),
    desc: L(
      "Transisi mulus mengikuti ritme bicara dan musik, dan suaranya rata dari awal sampai akhir.",
      "Smooth transitions that follow the rhythm of the speech and music, with audio that stays even from start to finish.",
    ),
  },
  {
    title: L("Dicek sebelum dikirim", "Checked before delivery"),
    desc: L(
      "Saya tonton ulang dari awal sampai akhir supaya tidak ada yang terlewat.",
      "I watch it again from start to finish so nothing slips through.",
    ),
  },
  {
    title: L("Ikut gaya channel-mu", "Fits your channel's style"),
    desc: L(
      "Saya mengikuti arahan dan gaya yang sudah ada di channel-mu, lalu merevisi sampai pas.",
      "I follow your direction and your channel's existing style, then revise until it feels right.",
    ),
  },
];
