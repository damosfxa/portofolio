import type { Metadata } from "next";
import { EditorView } from "@/components/editor-view";
import { loadVideoWorks } from "@/lib/content";

// Perubahan dari admin muncul paling lambat 60 detik kemudian.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Rizky Rhamadani | Video Editor",
  description:
    "Video editor di Sleman, Yogyakarta. Mengedit video pendek vertikal untuk TikTok, Reels, dan Shorts: klip podcast, video promosi, dan motion graphic.",
  alternates: { canonical: "/editor" },
};

export default async function EditorPage() {
  const videos = await loadVideoWorks();
  return <EditorView videos={videos} />;
}
