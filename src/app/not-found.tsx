import Link from "next/link";

// Halaman 404 bertema situs: angka besar, satu kalimat, dan jalan pulang ke dua halaman utama.
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-8 px-4 py-20 sm:px-6">
      <p className="font-display text-[clamp(7rem,28vw,18rem)] font-bold leading-[0.8] tracking-[-0.06em] text-ink/10">404</p>
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl">Halaman tidak ditemukan</h1>
        <p className="max-w-md text-lg leading-relaxed text-ink-soft">
          Link ini mungkin salah ketik atau sudah dipindah. Page not found.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className="inline-flex items-center rounded-full bg-ink px-5 py-2.5 font-semibold text-paper transition-opacity hover:opacity-90">
          Ke beranda
        </Link>
        <Link href="/programming" data-craft="code" className="inline-flex items-center rounded-full border border-line px-5 py-2.5 font-semibold text-ink transition-colors hover:border-accent hover:text-accent">
          Programming
        </Link>
        <Link href="/editor" data-craft="edit" className="inline-flex items-center rounded-full border border-line px-5 py-2.5 font-semibold text-ink transition-colors hover:border-accent hover:text-accent">
          Video editor
        </Link>
      </div>
    </main>
  );
}
