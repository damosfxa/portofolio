"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError("Email atau password salah. Coba lagi.");
      setLoading(false);
      return;
    }

    sessionStorage.setItem("rr_admin_auth", "true");
    router.push("/admin/hari-ini");
    router.refresh();
  };

  const field =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-text-subtle transition-colors focus:border-primary focus:outline-none";

  return (
    <div className="dot-grid relative flex min-h-[100dvh] flex-col bg-background">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <span className="font-display text-xl font-bold tracking-[-0.04em]">RR</span>
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Kembali ke situs
        </Link>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em] text-foreground">Masuk admin</h1>
          <p className="mt-3 text-text-muted">Kelola proyek, video, klien, dan pekerjaan harian.</p>

          <form onSubmit={handleLogin} className="mt-10 flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.5)]">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-semibold">Email</label>
              <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} placeholder="nama@email.com" required />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm font-semibold">Password</label>
              <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} placeholder="••••••••" required />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm font-medium text-red-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-5 py-3 font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Memeriksa..." : "Masuk"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
