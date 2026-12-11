// Mengubah link video dari admin menjadi alamat pemutar (embed) dan gambar sampul.
// Didukung: YouTube (termasuk Shorts), TikTok, Instagram Reels, Google Drive, dan file video langsung.

export type VideoSource =
  | { kind: "embed"; embed: string; thumb: string | null; platform: string }
  | { kind: "file"; src: string }
  | { kind: "link"; href: string };

export function parseVideo(url: string): VideoSource {
  const u = url.trim();

  const yt = u.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?(?:.*&)?v=|embed\/|live\/))([\w-]{11})/);
  if (yt) {
    return {
      kind: "embed",
      embed: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0&playsinline=1`,
      thumb: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`,
      platform: "YouTube",
    };
  }

  const tt = u.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if (tt) return { kind: "embed", embed: `https://www.tiktok.com/player/v1/${tt[1]}?autoplay=1&rel=0`, thumb: null, platform: "TikTok" };

  const ig = u.match(/instagram\.com\/(?:reels?|p)\/([\w-]+)/);
  if (ig) return { kind: "embed", embed: `https://www.instagram.com/reel/${ig[1]}/embed`, thumb: null, platform: "Instagram" };

  const drive = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/);
  if (drive) {
    return {
      kind: "embed",
      embed: `https://drive.google.com/file/d/${drive[1]}/preview`,
      thumb: `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w720`,
      platform: "Google Drive",
    };
  }

  if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u)) return { kind: "file", src: u };

  return { kind: "link", href: u };
}
