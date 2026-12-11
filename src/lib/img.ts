import type { SyntheticEvent } from "react";
import { getImageProps } from "next/image";

/**
 * Atribut <img> yang dioptimasi Next.js: gambar dikecilkan sesuai layar dan diubah ke WebP/AVIF.
 * `sizes` = perkiraan lebar gambar di layar, misalnya "(min-width: 768px) 50vw, 100vw".
 * Hanya file lokal dan Supabase Storage (lihat images.remotePatterns di next.config.ts);
 * link lain seperti sampul YouTube, SVG, dan data URI dibiarkan apa adanya.
 */
const STORAGE = "https://hjzqbugelzeppvdadioi.supabase.co/storage/v1/object/public/";

export function optimized(src: string, sizes: string) {
  const allowed = (src.startsWith("/") && !src.startsWith("//")) || src.startsWith(STORAGE);
  if (!allowed || /\.svg(\?|$)/i.test(src)) return { src };
  const { props } = getImageProps({ src, alt: "", fill: true, sizes });
  // Cadangan: kalau versi optimasi gagal dimuat, pakai file aslinya.
  const onError = (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fallback) return;
    img.dataset.fallback = "1";
    img.removeAttribute("srcset");
    img.src = src;
  };
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes, onError };
}
