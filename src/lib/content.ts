import { supabase } from "@/lib/supabase";
import type { ClientWork, Certificate, Project, Skill, TestimonialItem, TimelineItem, VideoWork } from "@/lib/types";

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
  // Tabel belum dibuat (PGRST205): halaman memakai contoh bawaan, jadi cukup diam.
  if (error && error.code !== "PGRST205") console.error("Gagal memuat video_works:", error.message);
  return (data ?? []) as VideoWork[];
}

/** Karya bersama klien untuk satu halaman. Kalau tabel client_works belum dibuat, hasilnya kosong. */
export async function loadClientWorks(craft: "code" | "edit") {
  const { data, error } = await supabase
    .from("client_works")
    .select("*")
    .eq("craft", craft)
    .order("sort", { ascending: true })
    .order("id", { ascending: false });
  if (error && error.code !== "PGRST205") console.error("Gagal memuat client_works:", error.message);
  return (data ?? []) as ClientWork[];
}
