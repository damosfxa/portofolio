import type { Metadata } from "next";
import { ProgrammingView } from "@/components/programming-view";
import { loadClientWorks, loadPortfolio } from "@/lib/content";

// Perubahan dari admin muncul paling lambat 60 detik kemudian.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Rizky Rhamadani | Fullstack Developer",
  description:
    "Fullstack developer di Sleman, Yogyakarta. Membangun aplikasi web, dashboard admin, dan sistem untuk operasional bisnis dengan Next.js, TypeScript, dan PostgreSQL.",
  alternates: { canonical: "/programming" },
};

export default async function ProgrammingPage() {
  const [data, clientWorks] = await Promise.all([loadPortfolio(), loadClientWorks("code")]);
  return <ProgrammingView {...data} clientWorks={clientWorks} />;
}
