"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Edit2, Trash2, Plus, X, Image as ImageIcon, Handshake } from "lucide-react";
import type { ClientWork } from "@/lib/types";

type Craft = ClientWork["craft"];

const EMPTY = {
  craft: "code" as Craft,
  client: "",
  client_role: "",
  client_logo: "",
  title: "",
  summary: "",
  result: "",
  media: "",
  link: "",
  quote: "",
  year: "",
  sort: 0,
};

const SETUP_HINT =
  "\n\nTabel klien belum dibuat. Jalankan file setup-tabel-klien.sql (folder CODINGAN/bisnis) di Supabase → SQL Editor dulu.";

const PAGE: Record<Craft, string> = { code: "Programming", edit: "Video editor" };

async function loadItems() {
  const { data, error } = await supabase.from("client_works").select("*").order("sort", { ascending: true }).order("id", { ascending: false });
  if (error) alert("Gagal memuat karya klien: " + error.message + (/client_works/.test(error.message) ? SETUP_HINT : ""));
  return (data ?? []) as ClientWork[];
}

/** Unggah file ke bucket "images" dan kembalikan URL publiknya. */
async function uploadFile(file: File, folder: string) {
  const ext = file.name.split(".").pop() || "bin";
  const name = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("images").upload(name, file, { contentType: file.type });
  if (error) throw error;
  return supabase.storage.from("images").getPublicUrl(name).data.publicUrl;
}

export default function AdminKlien() {
  const [items, setItems] = useState<ClientWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(EMPTY);
  const [uploading, setUploading] = useState<"media" | "logo" | null>(null);

  const fetchItems = async () => setItems(await loadItems());

  useEffect(() => {
    let active = true;
    loadItems().then((rows) => {
      if (!active) return;
      setItems(rows);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, kind: "media" | "logo") => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(kind);
    try {
      const url = await uploadFile(file, kind === "media" ? "client-media" : "client-logos");
      setFormData((prev) => (kind === "media" ? { ...prev, media: url } : { ...prev, client_logo: url }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      alert(`Gagal mengunggah: ${msg}\n\nKalau filenya video besar, unggah ke YouTube, TikTok, atau Google Drive lalu tempel link-nya saja.`);
    } finally {
      setUploading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client.trim() || !formData.title.trim()) return alert("Nama klien dan judul wajib diisi");
    const clean = (v: string) => v.trim() || null;
    const payload = {
      craft: formData.craft,
      client: formData.client.trim(),
      client_role: clean(formData.client_role),
      client_logo: clean(formData.client_logo),
      title: formData.title.trim(),
      summary: clean(formData.summary),
      result: clean(formData.result),
      media: clean(formData.media),
      link: clean(formData.link),
      quote: clean(formData.quote),
      year: clean(formData.year),
      sort: Number(formData.sort) || items.length + 1,
    };
    const { error } = editingId
      ? await supabase.from("client_works").update(payload).eq("id", editingId)
      : await supabase.from("client_works").insert([payload]);
    if (error) return alert("Gagal menyimpan: " + error.message + (/client_works/.test(error.message) ? SETUP_HINT : ""));
    setShowForm(false);
    fetchItems();
  };

  const openEdit = (w: ClientWork) => {
    setEditingId(w.id);
    setFormData({
      craft: w.craft,
      client: w.client || "",
      client_role: w.client_role || "",
      client_logo: w.client_logo || "",
      title: w.title || "",
      summary: w.summary || "",
      result: w.result || "",
      media: w.media || "",
      link: w.link || "",
      quote: w.quote || "",
      year: w.year || "",
      sort: w.sort || 0,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus karya klien ini dari portofolio?")) return;
    await supabase.from("client_works").delete().eq("id", id);
    fetchItems();
  };

  const input = "bg-background border border-border rounded-xl px-4 py-2.5 text-sm w-full";
  const set = (name: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setFormData({ ...formData, [name]: e.target.value });
  const openNew = () => {
    setEditingId(null);
    setFormData({ ...EMPTY, sort: items.length + 1 });
    setShowForm(true);
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Klien</h1>
          <p className="text-text-muted">
            Karya yang kamu buat bersama klien (client work). Tampil di bagian &quot;Bersama klien&quot; halaman Programming atau Video editor, dan baru muncul setelah ada isinya.
          </p>
        </div>
        {!showForm && (
          <button onClick={openNew} className="flex shrink-0 items-center gap-2 bg-foreground text-background font-bold px-5 py-2.5 rounded-xl hover:-translate-y-0.5 hover:shadow-lg transition-all text-sm">
            <Plus className="w-4 h-4" /> Tambah Karya
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-surface border border-border rounded-2xl p-6 mb-8 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-foreground">{editingId ? "Edit Karya Klien" : "Tambah Karya Klien"}</h2>
            <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-foreground" aria-label="Tutup"><X className="w-5 h-5" /></button>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Tampil di halaman *</label>
                <select value={formData.craft} onChange={set("craft")} className={input}>
                  <option value="code">Programming</option>
                  <option value="edit">Video editor</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Nama klien / brand *</label>
                <input value={formData.client} onChange={set("client")} className={input} placeholder="Contoh: Toko Kue Bu Sari" required />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Peran klien</label>
                <input value={formData.client_role} onChange={set("client_role")} className={input} placeholder="Contoh: Pemilik usaha" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_8rem] gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Judul karya *</label>
                <input value={formData.title} onChange={set("title")} className={input} placeholder="Contoh: Sistem kasir dan stok untuk 2 cabang" required />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Tahun</label>
                <input value={formData.year} onChange={set("year")} className={input} placeholder="2026" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Apa yang kamu kerjakan</label>
              <textarea value={formData.summary} onChange={set("summary")} className={input} rows={3} placeholder="Masalah klien dan apa yang kamu buat untuk menyelesaikannya." />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Hasil untuk klien</label>
              <input value={formData.result} onChange={set("result")} className={input} placeholder="Contoh: Rekap stok yang dulu 2 jam sekarang 5 menit" />
              <p className="text-xs text-text-muted">Tulis hasil yang benar-benar terjadi. Angka asli lebih meyakinkan daripada kata sifat.</p>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Kata-kata klien (testimoni)</label>
              <textarea value={formData.quote} onChange={set("quote")} className={input} rows={2} placeholder="Kutip persis dari chat atau ulasan klien, dengan izin mereka." />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Gambar atau video karya</label>
              <div className="flex gap-2">
                <input value={formData.media} onChange={set("media")} className={input} placeholder="Screenshot, file mp4, atau link YouTube / Google Drive" />
                <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-surface-hover">
                  {uploading === "media" ? "Mengunggah..." : <><ImageIcon className="w-4 h-4" /> Unggah</>}
                  <input type="file" accept="image/*,video/mp4,video/webm" onChange={(e) => handleUpload(e, "media")} className="hidden" disabled={!!uploading} />
                </label>
              </div>
              <p className="text-xs text-text-muted">
                Halaman Programming menampilkannya mendatar (16:10), halaman Video editor tegak (9:16). Pastikan klien mengizinkan karyanya ditampilkan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Logo / foto klien</label>
                <div className="flex gap-2">
                  <input value={formData.client_logo} onChange={set("client_logo")} className={input} placeholder="Opsional" />
                  <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:bg-surface-hover">
                    {uploading === "logo" ? "Mengunggah..." : <><ImageIcon className="w-4 h-4" /> Unggah</>}
                    <input type="file" accept="image/*" onChange={(e) => handleUpload(e, "logo")} className="hidden" disabled={!!uploading} />
                  </label>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Link hasil (opsional)</label>
                <input value={formData.link} onChange={set("link")} className={input} placeholder="Website live, video di TikTok/YouTube, dll." />
              </div>
            </div>

            <div className="flex flex-col gap-2 md:w-40">
              <label className="text-sm font-semibold">Urutan (Sort)</label>
              <input type="number" value={formData.sort} onChange={set("sort")} className={input} placeholder="1" />
            </div>

            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-border">
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-border hover:bg-surface-hover">Batal</button>
              <button type="submit" disabled={!!uploading} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-primary text-white hover:bg-primary/90 shadow-sm disabled:opacity-60">
                {editingId ? "Simpan Perubahan" : "Simpan Karya"}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 flex flex-col items-center justify-center text-center">
          <Handshake className="w-8 h-8 text-text-muted mb-3" />
          <p className="text-text-muted mb-4">Belum ada karya klien. Tambahkan proyek yang kamu kerjakan untuk klien supaya calon klien lain percaya.</p>
          <button onClick={openNew} className="text-primary font-semibold text-sm hover:underline">+ Tambah Karya Pertama</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {items.map((w) => (
            <div key={w.id} className="flex items-center justify-between gap-4 p-4 bg-surface border border-border rounded-xl hover:border-border-hover transition-colors">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-12 bg-background rounded-lg border border-border overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {w.media && !/\.(mp4|webm|mov)/i.test(w.media) ? <img src={w.media} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-text-muted"><Handshake className="w-4 h-4" /></div>}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-foreground truncate">{w.title}</h3>
                  <p className="text-xs text-text-muted truncate">
                    {w.client} • {PAGE[w.craft]} • Urutan: #{w.sort || "-"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => openEdit(w)} className="p-2 text-text-muted hover:text-foreground hover:bg-surface-hover rounded-lg transition-colors" aria-label="Edit"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(w.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" aria-label="Hapus"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
