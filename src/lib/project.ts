import { fallbackThumbnails } from "@/content/site";
import type { Project } from "@/lib/types";

// Thumbnail bisa berupa URL penuh, path relatif, atau kosong (pakai screenshot cadangan).
export const thumbnailOf = (project: Project) => {
  const thumb = project.thumbnail;
  if (thumb) return thumb.startsWith("http") ? thumb : "/" + thumb.replace(/^\//, "");
  const key = project.link?.replace(/\/$/, "");
  return (key && fallbackThumbnails[key]) || null;
};

/** Thumbnail lalu gambar galeri, tanpa duplikat. */
export const imagesOf = (p: Project) =>
  [thumbnailOf(p), ...(p.gallery ?? [])].filter((x, i, all): x is string => !!x && all.indexOf(x) === i);
