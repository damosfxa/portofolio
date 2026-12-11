// Klip untuk aplikasi edit di hero halaman Editor (panel media berisi tiga klip).
// Titik potong (cuts) dideteksi dari pergantian adegan video dengan ffmpeg, dan wave diambil dari
// puncak volume audio aslinya, jadi timeline sesuai editan sebenarnya. Waktu dalam detik.
// Konten: podcast Talk With Suli; dua klip dari TikTok (dikirim Rizky) dan Klip 11 dari Documents/vidio/Export.

import type { VideoWork } from "@/lib/types";

export type HeroTimeline = {
  video: string;
  poster: string;
  project: string;
  duration: number;
  /** Batas potongan klip di track video. */
  cuts: number[];
  /** Label untuk potongan tertentu (indeks potongan). */
  labels: Record<number, string>;
  /** Kata kunci teks yang muncul di video. */
  captions: { t: number; text: string }[];
  /** Sound effect beserta jenisnya. */
  sfx: { t: number; kind: "boom" | "swipe" | "shutter" | "pop" | "whoosh" | "heart" }[];
  /** Puncak volume audio asli (48 titik), untuk track A1. */
  wave?: number[];
};

const FERRARI: HeroTimeline = {
  video: "/videos/ferrari.mp4",
  poster: "/videos/ferrari.jpg",
  project: "suli-beli-ferrari-uang-pas.mp4",
  duration: 32.3,
  cuts: [0, 3.97, 11.67, 14.83, 21.93, 25.27, 28.77, 29.8, 32.3],
  labels: { 0: "Hook" },
  captions: [],
  sfx: [],
  wave: [14, 17, 17, 16, 11, 6, 13, 18, 17, 16, 16, 14, 15, 19, 17, 16, 6, 10, 14, 12, 13, 13, 11, 18, 15, 13, 16, 16, 11, 13, 16, 12, 14, 4, 14, 11, 13, 14, 15, 4, 8, 19, 11, 20, 14, 4, 4, 4],
};

const FYP: HeroTimeline = {
  video: "/videos/fyp.mp4",
  poster: "/videos/fyp.jpg",
  project: "suli-iphone-biar-fyp.mp4",
  duration: 24.32,
  cuts: [0, 2.93, 5.07, 9.47, 11.53, 14.77, 16.9, 19.43, 21.4, 24.32],
  labels: { 0: "Hook", 8: "CTA" },
  captions: [],
  sfx: [],
  wave: [7, 15, 20, 14, 20, 18, 14, 14, 15, 15, 10, 19, 14, 19, 16, 17, 14, 18, 17, 15, 11, 7, 5, 15, 13, 15, 10, 13, 4, 16, 17, 16, 14, 17, 15, 14, 16, 11, 16, 4, 18, 17, 11, 4, 4, 4, 4, 4],
};

const TABUNGAN: HeroTimeline = {
  video: "/videos/tabungan.mp4",
  poster: "/videos/tabungan.jpg",
  project: "suli-klip11-tabungan.mp4",
  duration: 38.57,
  cuts: [0, 1.77, 3.93, 6.63, 9.37, 14.53, 16.97, 18.33, 20.1, 21.93, 24.33, 25.93, 27.9, 31.17, 33.67, 34.57, 36.1, 38.57],
  labels: { 0: "Hook" },
  captions: [],
  sfx: [],
  wave: [12, 12, 11, 11, 11, 11, 14, 9, 14, 16, 14, 6, 4, 15, 18, 16, 12, 12, 12, 14, 12, 10, 15, 14, 17, 18, 14, 14, 12, 12, 15, 11, 10, 13, 17, 16, 12, 15, 15, 18, 20, 15, 14, 12, 12, 4, 4, 4],
};

/** Klip yang tampil di aplikasi edit hero, urut sesuai panel media. */
export const HERO_EDITS: HeroTimeline[] = [FERRARI, FYP, TABUNGAN];

/**
 * Contoh hasil edit untuk bagian "Hasil edit" saat belum ada video di database (tabel video_works).
 * Begitu video ditambahkan lewat Admin, daftar dari database yang dipakai.
 */
export const SAMPLE_WORKS: VideoWork[] = [
  {
    id: -1,
    title: "Beli Ferrari uang pas?",
    description: "Video vertikal dengan elemen grafis yang bergerak: bar harga, popup keputusan, dan teks kata kunci yang mengikuti ucapan.",
    category: "Teks & elemen grafis",
    video_url: FERRARI.video,
    thumbnail: FERRARI.poster,
    aspect: "9:16",
    tools: null,
    sort: 1,
  },
  {
    id: -2,
    title: "Punya iPhone 18 biar FYP?",
    description: "Latar warna yang berganti mengikuti kata kunci, teks tebal, grafik naik, dan penutup ajakan menonton versi lengkap.",
    category: "Kinetic typography",
    video_url: FYP.video,
    thumbnail: FYP.poster,
    aspect: "9:16",
    tools: null,
    sort: 2,
  },
  {
    id: -3,
    title: "Tabungan 23 juta",
    description: "Cerita angka dengan label tabungan yang berubah, angka besar, dan footage pendukung di sela pembicaraan.",
    category: "Storytelling",
    video_url: TABUNGAN.video,
    thumbnail: TABUNGAN.poster,
    aspect: "9:16",
    tools: null,
    sort: 3,
  },
];
