import type { Metadata } from "next";
import { ProgrammingView } from "@/components/programming-view";
import { loadClientWorks, loadPortfolio } from "@/lib/content";

// Perubahan dari admin muncul paling lambat 60 detik kemudian.
export const revalidate = 60;

const title = "Rizky Rhamadani | Fullstack Developer";
const description =
  "Fullstack developer di Sleman, Yogyakarta. Membangun aplikasi web, dashboard admin, dan sistem untuk operasional bisnis dengan Next.js, TypeScript, dan PostgreSQL.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/programming" },
  // Pratinjau link saat dibagikan (WhatsApp, LinkedIn, dll.) memakai judul halaman ini, bukan judul beranda.
  openGraph: {
    title,
    description,
    url: "/programming",
    siteName: "Rizky Rhamadani",
    images: [{ url: "/assets/images/og-cover-v2.png", width: 1200, height: 630, alt: title }],
    type: "website",
    locale: "id_ID",
  },
  twitter: { card: "summary_large_image", title, description, images: ["/assets/images/og-cover-v2.png"] },
};

export default async function ProgrammingPage() {
  const [data, clientWorks] = await Promise.all([loadPortfolio(), loadClientWorks("code")]);
  return <ProgrammingView {...data} clientWorks={clientWorks} />;
}
