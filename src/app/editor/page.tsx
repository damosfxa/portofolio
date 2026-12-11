import type { Metadata } from "next";
import { EditorView } from "@/components/editor-view";
import { loadClientWorks, loadVideoWorks } from "@/lib/content";

// Perubahan dari admin muncul paling lambat 60 detik kemudian.
export const revalidate = 60;

const title = "Rizky Rhamadani | Video Editor";
const description =
  "Video editor di Sleman, Yogyakarta. Mengedit video kreator, brand, dan bisnis sampai siap tayang, terutama video landscape untuk YouTube. Bisa jadi editor tetap untuk channel-mu.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/editor" },
  // Pratinjau link saat dibagikan (WhatsApp, LinkedIn, dll.) memakai judul halaman ini, bukan judul beranda.
  openGraph: {
    title,
    description,
    url: "/editor",
    siteName: "Rizky Rhamadani",
    images: [{ url: "/assets/images/og-cover-v2.png", width: 1200, height: 630, alt: title }],
    type: "website",
    locale: "id_ID",
  },
  twitter: { card: "summary_large_image", title, description, images: ["/assets/images/og-cover-v2.png"] },
};

export default async function EditorPage() {
  const [videos, clientWorks] = await Promise.all([loadVideoWorks(), loadClientWorks("edit")]);
  return <EditorView videos={videos} clientWorks={clientWorks} />;
}
