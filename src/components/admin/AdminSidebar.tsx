"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  LayoutDashboard, LogOut, Code, Award, Clock, User, ArrowUpRight, Quote, Calculator, Receipt,
  MessageSquareText, MessagesSquare, Bot, Menu, X, Sun, Moon, Film, Handshake, CalendarCheck,
} from "lucide-react";

type Item = { label: string; path: string; icon: React.ReactNode };

// Menu dikelompokkan menurut kegiatan: kerja harian, uang, lalu isi portofolio.
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "Kerja",
    items: [
      { label: "Hari ini", path: "/admin/hari-ini", icon: <CalendarCheck className="h-4 w-4" /> },
      { label: "Agent klien", path: "/admin/agent-klien", icon: <Bot className="h-4 w-4" /> },
      { label: "Balas chat", path: "/admin/balas-chat", icon: <MessagesSquare className="h-4 w-4" /> },
      { label: "Template chat", path: "/admin/template-chat", icon: <MessageSquareText className="h-4 w-4" /> },
    ],
  },
  {
    title: "Uang",
    items: [
      { label: "Kalkulator harga", path: "/admin/estimasi", icon: <Calculator className="h-4 w-4" /> },
      { label: "Invoice", path: "/admin/invoice", icon: <Receipt className="h-4 w-4" /> },
    ],
  },
  {
    title: "Portofolio",
    items: [
      { label: "Proyek", path: "/admin", icon: <LayoutDashboard className="h-4 w-4" /> },
      { label: "Video", path: "/admin/video", icon: <Film className="h-4 w-4" /> },
      { label: "Klien", path: "/admin/klien", icon: <Handshake className="h-4 w-4" /> },
      { label: "Skill", path: "/admin/skills", icon: <Code className="h-4 w-4" /> },
      { label: "Sertifikat", path: "/admin/certificates", icon: <Award className="h-4 w-4" /> },
      { label: "Perjalanan", path: "/admin/timeline", icon: <Clock className="h-4 w-4" /> },
      { label: "Testimoni", path: "/admin/testimonials", icon: <Quote className="h-4 w-4" /> },
      { label: "Profil", path: "/admin/profile", icon: <User className="h-4 w-4" /> },
    ],
  },
];

const ALL = GROUPS.flatMap((g) => g.items);

function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // Tema baru diketahui setelah mount; sebelum itu ikon disembunyikan supaya tidak berkedip.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Pakai tema terang" : "Pakai tema gelap"}
      title={dark ? "Tema terang" : "Tema gelap"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-border-hover"
    >
      {mounted ? dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" /> : <span className="h-4 w-4" />}
    </button>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  // Di HP sidebar jadi laci yang dibuka dari bar atas; di layar lebar tetap menempel di kiri.
  const [open, setOpen] = useState(false);

  if (pathname === "/admin/login") return null;

  const handleLogout = () => {
    sessionStorage.removeItem("rr_admin_auth");
    router.push("/admin/login");
  };

  const current = ALL.find((item) => item.path === pathname)?.label ?? "Admin";

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md md:hidden">
        <button onClick={() => setOpen(true)} aria-label="Buka menu" className="-ml-2 rounded-lg p-2 hover:bg-surface-hover">
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-display text-lg font-bold tracking-tight">RR</span>
        <span className="truncate text-sm text-text-muted">{current}</span>
      </header>
      {open && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-64 shrink-0 flex-col border-r border-border bg-surface transition-transform md:sticky md:top-0 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-6">
          <Link href="/admin/hari-ini" onClick={() => setOpen(false)} className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold tracking-[-0.04em] text-foreground">RR</span>
            <span className="text-sm font-medium text-text-muted">Admin</span>
          </Link>
          <button onClick={() => setOpen(false)} aria-label="Tutup menu" className="-mr-2 rounded-lg p-2 hover:bg-surface-hover md:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Menu admin">
          {GROUPS.map((group) => (
            <div key={group.title} className="mt-4 first:mt-1">
              <p className="px-3 pb-1.5 text-xs font-semibold text-text-subtle">{group.title}</p>
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.path;
                  return (
                    <li key={item.path}>
                      <Link
                        href={item.path}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          active ? "bg-surface-hover text-foreground" : "text-text-muted hover:bg-surface-hover/60 hover:text-foreground"
                        }`}
                      >
                        {active && <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary" aria-hidden />}
                        <span className={active ? "text-primary" : ""}>{item.icon}</span>
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-2 border-t border-border p-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            Lihat situs <ArrowUpRight className="h-4 w-4" />
          </a>
          <ThemeButton />
          <button
            onClick={handleLogout}
            aria-label="Keluar"
            title="Keluar"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-red-500 transition-colors hover:border-red-500/40 hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </>
  );
}
