import { supabase } from "@/lib/supabase";
import type { Certificate, Project, Skill, TestimonialItem, TimelineItem, VideoWork } from "@/lib/types";

/** Isi halaman Programming dan versi ringkas. */
export async function loadPortfolio() {
  const [projectsRes, skillsRes, certsRes, timelineRes, testiRes] = await Promise.all([
    supabase.from("projects").select("*").order("sort", { ascending: true }).order("id", { ascending: false }),
    supabase.from("skills").select("*").order("sort", { ascending: true }),
    supabase.from("certificates").select("*").order("sort", { ascending: true }).order("id", { ascending: false }),
    supabase.from("timeline").select("*").order("sort", { ascending: true }).order("id", { ascending: false }),
    supabase.from("testimonials").select("*").order("sort", { ascending: true }).order("id", { ascending: false }),
  ]);
  return {
    projects: (projectsRes.data ?? []) as Project[],
    skills: (skillsRes.data ?? []) as Skill[],
    certificates: (certsRes.data ?? []) as Certificate[],
    timeline: (timelineRes.data ?? []) as TimelineItem[],
    testimonials: (testiRes.data ?? []) as TestimonialItem[],
  };
}

/** Isi halaman Editor. Kalau tabel video_works belum dibuat, hasilnya kosong (halaman tetap tampil). */
export async function loadVideoWorks() {
  const { data, error } = await supabase
    .from("video_works")
    .select("*")
    .order("sort", { ascending: true })
    .order("id", { ascending: false });
  if (error) console.error("Gagal memuat video_works:", error.message);
  return (data ?? []) as VideoWork[];
}
