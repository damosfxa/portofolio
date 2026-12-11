import type { Metadata } from "next";
import { EditorView } from "@/components/editor-view";
import { loadClientWorks, loadVideoWorks } from "@/lib/content";

// Perubahan dari admin muncul paling lambat 60 detik kemudian.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Rizky Rhamadani | Video Editor",
  description:
    "Video editor di Sleman, Yogyakarta. Mengedit video kreator, brand, dan bisnis sampai siap tayang, terutama video landscape untuk YouTube. Bisa jadi editor tetap untuk channel-mu.",
  alternates: { canonical: "/editor" },
};

export default async function EditorPage() {
  const [videos, clientWorks] = await Promise.all([loadVideoWorks(), loadClientWorks("edit")]);
  return <EditorView videos={videos} clientWorks={clientWorks} />;
}
