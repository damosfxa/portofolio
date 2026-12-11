"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Edit2, Trash2, Plus, X, Image as ImageIcon, Film } from "lucide-react";
import { parseVideo } from "@/lib/video";
import type { VideoWork } from "@/lib/types";

const EMPTY = { title: "", description: "", category: "Video promosi", video_url: "", thumbnail: "", aspect: "16:9", tools: "", sort: 0 };

const SETUP_HINT =
  "\n\nTabel video belum dibuat. Jalankan file setup-tabel-video.sql (folder CODINGAN/bisnis) di Supabase → SQL Editor dulu.";

async function loadVideos() {
  const { data, error } = await supabase.from("video_works").select("*").order("sort", { ascending: true }).order("id", { ascending: false });
  if (error) alert("Gagal memuat video: " + error.message + (/video_works/.test(error.message) ? SETUP_HINT : ""));
  return (data ?? []) as VideoWork[];
}

/** Unggah file ke bucket "images" (bucket yang sama dengan gambar proyek) dan kembalikan URL publiknya. */
async function uploadFile(file: File, folder: string) {
  const ext = file.name.split(".").pop() || "bin";
  const name = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("images").upload(name, file, { contentType: file.type });
  if (error) throw error;
  return supabase.storage.from("images").getPublicUrl(name).data.publicUrl;
}

/** Keterangan singkat jenis link, supaya kelihatan apakah video bisa diputar langsung di portofolio. */
function sourceLabel(url: string) {
  if (!url.trim()) return null;
  const s = parseVideo(url);
  if (s.kind === "embed") return `Diputar langsung di portofolio (${s.platform}).`;
  if (s.kind === "file") return "File video, diputar langsung di portofolio.";
  return "Link tidak dikenali: kartu video akan membuka link ini di tab baru.";
}

export default function AdminVideo() {
  const [items, setItems] = useState<VideoWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(EMPTY);
  const [uploading, setUploading] = useState<"video" | "thumb" | null>(null);

  const fetchItems = async () => setItems(await loadVideos());

  useEffect(() => {
    let active = true;
    loadVideos().then((rows) => {
      if (!active) return;
      setItems(rows);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, kind: "video" | "thumb") => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(kind);
    try {
      const url = await uploadFile(file, kind === "video" ? "videos" : "video-thumbs");
      setFormData((prev) => (kind === "video" ? { ...prev, video_url: url } : { ...prev, thumbnail: url }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      alert(
        `Gagal mengunggah ${kind === "video" ? "video" : "gambar"}: ${msg}` +
          (kind === "video" ? "\n\nKalau filenya besar, unggah ke YouTube, TikTok, atau Google Drive lalu tempel link-nya saja." : ""),
      );
    } finally {
      setUploading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.video_url.trim()) return alert("Judul dan link video wajib diisi");

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      category: formData.category.trim() || null,
      video_url: formData.video_url.trim(),
      thumbnail: formData.thumbnail.trim() || null,
      aspect: formData.aspect,
      tools: formData.tools.split(",").map((t) => t.trim()).filter(Boolean),
      sort: Number(formData.sort) || items.length + 1,
    };

    const { error } = editingId
      ? await supabase.from("video_works").update(payload).eq("id", editingId)
      : await supabase.from("video_works").insert([payload]);
    if (error) return alert("Gagal menyimpan video: " + error.message + (/video_works/.test(error.message) ? SETUP_HINT : ""));

    setShowForm(false);
    fetchItems();
  };

  const openEdit = (v: VideoWork) => {
    setEditingId(v.id);
    setFormData({
      title: v.title || "",
      description: v.description || "",
      category: v.category || "",
      video_url: v.video_url || "",
      thumbnail: v.thumbnail || "",
      aspect: v.aspect || "9:16",
      tools: (v.tools ?? []).join(", "),
      sort: v.sort || 0,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus video ini dari portofolio?")) return;
    await supabase.from("video_works").delete().eq("id", id);
    fetchItems();
  };

  const input = "bg-background border border-border rounded-xl px-4 py-2.5 text-sm w-full";
  const set = (name: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setFormData({ ...formData, [name]: e.target.value });

  const parsed = formData.video_url.trim() ? parseVideo(formData.video_url) : null;
  const needsThumb = parsed?.kind === "embed" && !parsed.thumb && !formData.thumbnail;

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Video</h1>
          <p className="text-text-muted">Hasil edit video untuk halaman Editor. Selama kosong, halaman Editor menampilkan ajakan untuk minta contoh lewat pesan.</p>
        </div>
        {!showForm && (
          <button
            onClick={() => { setEditingId(null); setFormData({ ...EMPTY, sort: items.length + 1 }); setShowForm(true); }}
            className="flex shrink-0 items-center gap-2 bg-foreground text-background font-bold px-5 py-2.5 rounded-xl hover:-translate-y-0.5 hover:shadow-lg transition-all text-sm"
          >
            <Plus className="w-4 h-4" /> Tambah Video
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-surface border border-border rounded-2xl p-6 mb-8 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-foreground">{editingId ? "Edit Video" : "Tambah Video"}</h2>
            <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-foreground"><X className="w-5 h-5" /></button>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Link video *</label>
              <div className="flex gap-2">
                <input value={formData.video_url} onChange={set("video_url")} className={input} placeholder="Link YouTube, TikTok, Instagram Reels, atau Google Drive" required />
                <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-surface-hover">
                  {uploading === "video" ? "Mengunggah..." : <><Film className="w-4 h-4" /> Unggah</>}
                  <input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={(e) => handleUpload(e, "video")} className="hidden" disabled={!!uploading} />
                </label>
              </div>
              <p className="text-xs text-text-muted">
                {sourceLabel(formData.video_url) ?? "Tempel link, atau unggah file mp4 kecil (paket gratis Supabase membatasi ukuran file, biasanya 50 MB)."}
                {" "}Pastikan videonya publik atau &quot;siapa saja yang punya link&quot;, dan kamu boleh menampilkannya (cek aturan campaign atau izin klien).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Judul *</label>
                <input value={formData.title} onChange={set("title")} className={input} placeholder="Contoh: Video profil Toko Kue Bu Sari" required />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Kategori</label>
                <input value={formData.category} onChange={set("category")} className={input} list="video-categories" placeholder="Video promosi" />
                <datalist id="video-categories">
                  <option value="Video YouTube" />
                  <option value="Video promosi" />
                  <option value="Iklan" />
                  <option value="Konten media sosial" />
                  <option value="Vlog" />
                </datalist>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Keterangan</label>
              <textarea value={formData.description} onChange={set("description")} className={input} rows={3} placeholder="Apa yang kamu kerjakan di video ini, misalnya menyusun alur, merapikan suara, atau menambah teks dan musik." />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Gambar sampul {needsThumb ? "(disarankan untuk link TikTok/Instagram)" : "(opsional)"}</label>
              <div className="flex gap-2">
                <input value={formData.thumbnail} onChange={set("thumbnail")} className={input} placeholder="Kosongkan untuk YouTube, Google Drive, dan file mp4 (sampul diambil otomatis)" />
                <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-surface-hover">
                  {uploading === "thumb" ? "Mengunggah..." : <><ImageIcon className="w-4 h-4" /> Unggah</>}
                  <input type="file" accept="image/*" onChange={(e) => handleUpload(e, "thumb")} className="hidden" disabled={!!uploading} />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Bentuk video</label>
                <select value={formData.aspect} onChange={set("aspect")} className={input}>
                  <option value="16:9">Horizontal 16:9 (YouTube, iklan, presentasi)</option>
                  <option value="9:16">Vertikal 9:16 (Reels, TikTok)</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Alat (pisahkan koma)</label>
                <input value={formData.tools} onChange={set("tools")} className={input} placeholder="Contoh: After Effects, CapCut" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Urutan (Sort)</label>
                <input type="number" value={formData.sort} onChange={set("sort")} className={input} placeholder="1" />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-border">
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-border hover:bg-surface-hover">Batal</button>
              <button type="submit" disabled={!!uploading} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-primary text-white hover:bg-primary/90 shadow-sm disabled:opacity-60">{editingId ? "Simpan Perubahan" : "Simpan Video"}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 flex flex-col items-center justify-center text-center">
          <p className="text-text-muted mb-4">Belum ada video. Tambahkan hasil edit terbaikmu supaya halaman Editor terisi.</p>
          <button onClick={() => { setFormData({ ...EMPTY, sort: 1 }); setShowForm(true); }} className="text-primary font-semibold text-sm hover:underline">+ Tambah Video Pertama</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {items.map((v) => {
            const s = parseVideo(v.video_url);
            const thumb = v.thumbnail || (s.kind === "embed" ? s.thumb : null);
            return (
              <div key={v.id} className="flex items-center justify-between gap-4 p-4 bg-surface border border-border rounded-xl hover:border-border-hover transition-colors">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-16 bg-background rounded-lg border border-border overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {thumb ? <img src={thumb} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-text-muted"><Film className="w-4 h-4" /></div>}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-foreground truncate">{v.title}</h3>
                    <p className="text-xs text-text-muted">
                      {v.category || "Tanpa kategori"} • {v.aspect || "9:16"} • {s.kind === "embed" ? s.platform : s.kind === "file" ? "File video" : "Link luar"} • Urutan: #{v.sort || "-"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => openEdit(v)} className="p-2 text-text-muted hover:text-foreground hover:bg-surface-hover rounded-lg transition-colors"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(v.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
