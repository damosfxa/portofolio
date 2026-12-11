import type { Metadata } from "next";
import { HomeView } from "@/components/home-view";
import { loadPortfolio } from "@/lib/content";
import { thumbnailOf } from "@/lib/project";

// Screenshot proyek dari admin; perubahan muncul paling lambat 60 detik kemudian.
export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const { projects } = await loadPortfolio();
  return <HomeView images={projects.slice(0, 3).map(thumbnailOf)} />;
}
