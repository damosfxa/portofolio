"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { Play, Rocket } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/*
 * Mockup editor kode yang bisa dimainkan: tab file (halaman, API, database) dengan kode yang
 * mengetik sendiri, pratinjau hasil kode di sebelahnya, terminal dengan log server, serta
 * tombol Run dan Deploy. Semua animasi berhenti saat tidak terlihat di layar.
 */

type Tok = [cls: string, text: string];
type FileId = "page" | "api" | "db";

const K = "text-accent"; // kata kunci
const S = "text-emerald-600 dark:text-emerald-400"; // string
const F = "text-violet-600 dark:text-violet-400"; // fungsi / komponen
const N = "text-amber-600 dark:text-amber-400"; // angka
const C = "text-ink-soft"; // komentar
const P = "text-ink"; // biasa

const FILES: Record<FileId, { name: string; lines: Tok[][] }> = {
  page: {
    name: "dashboard/page.tsx",
    lines: [
      [[C, "// Ringkasan toko hari ini"]],
      [[K, "export default async function "], [F, "Page"], [P, "() {"]],
      [[P, "  "], [K, "const "], [P, "data = "], [K, "await "], [F, "getOrders"], [P, "("], [S, '"today"'], [P, ")"]],
      [[P, "  "], [K, "return "], [P, "("]],
      [[P, "    <"], [F, "Grid"], [P, ">"]],
      [[P, "      <"], [F, "Stat "], [P, "label="], [S, '"Pesanan" '], [P, "value={data.n} />"]],
      [[P, "      <"], [F, "Chart "], [P, "data={data.week} />"]],
      [[P, "      <"], [F, "LowStock "], [P, "limit={"], [N, "5"], [P, "} />"]],
      [[P, "    </"], [F, "Grid"], [P, ">"]],
      [[P, "  )"]],
      [[P, "}"]],
    ],
  },
  api: {
    name: "api/orders/route.ts",
    lines: [
      [[K, "import "], [P, "{ db } "], [K, "from "], [S, '"@/lib/db"']],
      [],
      [[K, "export async function "], [F, "GET"], [P, "() {"]],
      [[P, "  "], [K, "const "], [P, "orders = "], [K, "await "], [P, "db.order."], [F, "findMany"], [P, "({"]],
      [[P, "    where: { date: "], [F, "today"], [P, "() },"]],
      [[P, "    include: { items: "], [K, "true "], [P, "},"]],
      [[P, "  })"]],
      [[P, "  "], [K, "return "], [P, "Response."], [F, "json"], [P, "(orders)"]],
      [[P, "}"]],
    ],
  },
  db: {
    name: "schema.sql",
    lines: [
      [[C, "-- Tabel produk dan stoknya"]],
      [[K, "create table "], [F, "produk "], [P, "("]],
      [[P, "  id      "], [K, "bigint primary key"], [P, ","]],
      [[P, "  nama    "], [K, "text not null"], [P, ","]],
      [[P, "  harga   "], [K, "integer"], [P, ","]],
      [[P, "  stok    "], [K, "integer default "], [N, "0"]],
      [[P, ");"]],
      [],
      [[K, "select "], [P, "nama, stok "], [K, "from "], [F, "produk"]],
      [[K, "where "], [P, "stok < "], [N, "5"], [P, ";"]],
    ],
  },
};

const LOGS = [
  "GET /dashboard 200 in 42ms",
  "GET /api/orders 200 in 18ms",
  "POST /api/orders 201 in 61ms",
  "GET /api/produk?stok<5 200 in 23ms",
  "PATCH /api/produk/12 200 in 37ms",
];

const COPY = {
  id: { orders: "Pesanan hari ini", revenue: "Omzet", low: "Stok menipis", week: "7 hari terakhir", run: "Jalankan", deploy: "Deploy", deploying: "Deploy", live: "Online ✓", left: "sisa" },
  en: { orders: "Orders today", revenue: "Revenue", low: "Low stock", week: "Last 7 days", run: "Run", deploy: "Deploy", deploying: "Deploying", live: "Live ✓", left: "left" },
};

const totalChars = (lines: Tok[][]) => lines.reduce((n, l) => n + l.reduce((m, [, t]) => m + t.length, 0) + 1, 0);

/** Potong token per baris sampai karakter ke-`shown`; tandai baris tempat kursor berada. */
function sliceLines(lines: Tok[][], shown: number) {
  const out: { toks: Tok[]; cursor: boolean }[] = [];
  let left = shown;
  let cursorDone = false;
  for (const line of lines) {
    const toks: Tok[] = [];
    for (const [cls, text] of line) {
      if (left <= 0) break;
      const piece = text.slice(0, left);
      left -= piece.length;
      toks.push([cls, piece]);
    }
    left -= 1; // ganti baris
    const cursor = !cursorDone && left < 0;
    if (cursor) cursorDone = true;
    out.push({ toks, cursor });
  }
  return out;
}

/** Menampilkan kode sampai karakter ke-`shown`, dengan kursor berkedip di ujungnya. */
function Code({ lines, shown }: { lines: Tok[][]; shown: number }) {
  const rows = sliceLines(lines, shown);
  return (
    <pre className="font-mono text-[11.5px] leading-[1.65] sm:text-xs">
      {rows.map((row, li) => (
        <div key={li} className="flex">
          <span className="w-6 shrink-0 select-none pr-2.5 text-right text-ink-soft/50">{li + 1}</span>
          <span className="whitespace-pre">
            {row.toks.map(([cls, text], i) => (
              <span key={i} className={cls}>
                {text}
              </span>
            ))}
            {row.cursor && <span className="caret ml-px inline-block h-[1.1em] w-[2px] translate-y-[2px] bg-accent" />}
          </span>
        </div>
      ))}
    </pre>
  );
}

function CountUp({ to, prefix = "", run }: { to: number; prefix?: string; run: number }) {
  const [v, setV] = useState(to);
  useEffect(() => {
    const c = animate(0, to, { duration: 1.2, ease: [0.22, 1, 0.36, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [to, run]);
  return (
    <span className="tabular-nums">
      {prefix}
      {v.toLocaleString("id-ID")}
    </span>
  );
}

const BARS = [42, 58, 50, 74, 66, 88, 96];

/** Hasil dari file yang sedang dibuka. */
function Preview({ file, run }: { file: FileId; run: number }) {
  const { locale } = useLanguage();
  const c = COPY[locale];

  if (file === "api") {
    return (
      <pre key={run} className="preview-in font-mono text-[11px] leading-[1.6] text-ink">
        {"[\n"}
        {[
          ["INV-2041", 3, 185000],
          ["INV-2042", 1, 42000],
          ["INV-2043", 5, 310000],
        ].map(([id, items, total], i) => (
          <span key={String(id)} className="block" style={{ animationDelay: `${i * 0.12}s` }}>
            {"  { "}
            <span className="text-ink-soft">id:</span> <span className={S}>&quot;{id}&quot;</span>, <span className="text-ink-soft">items:</span>{" "}
            <span className={N}>{items}</span>, <span className="text-ink-soft">total:</span> <span className={N}>{total}</span>
            {" }"}
            {i < 2 ? "," : ""}
          </span>
        ))}
        {"]"}
      </pre>
    );
  }

  if (file === "db") {
    const rows: [string, number][] = [
      ["Kopi susu 1L", 3],
      ["Gula aren", 2],
      ["Cup 16oz", 4],
    ];
    return (
      <div key={run} className="preview-in overflow-hidden rounded-lg border border-line text-[11px]">
        <div className="grid grid-cols-[1fr_auto] bg-paper px-2.5 py-1.5 font-mono font-medium text-ink-soft">
          <span>nama</span>
          <span>stok</span>
        </div>
        {rows.map(([name, stock], i) => (
          <motion.div
            key={name}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 + i * 0.12 }}
            className="grid grid-cols-[1fr_auto] border-t border-line px-2.5 py-1.5 text-ink"
          >
            <span>{name}</span>
            <span className="font-mono text-edit">{stock}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div key={run} className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-line bg-paper p-2">
          <p className="text-[10px] text-ink-soft">{c.orders}</p>
          <p className="font-display text-lg font-semibold text-ink">
            <CountUp to={128} run={run} />
          </p>
        </div>
        <div className="rounded-lg border border-line bg-paper p-2">
          <p className="text-[10px] text-ink-soft">{c.revenue}</p>
          <p className="font-display text-lg font-semibold text-ink">
            <CountUp to={4250} prefix="Rp" run={run} />
            <span className="text-xs text-ink-soft">rb</span>
          </p>
        </div>
      </div>
      <div className="rounded-lg border border-line bg-paper p-2">
        <p className="mb-1.5 text-[10px] text-ink-soft">{c.week}</p>
        <div className="flex h-16 items-end gap-1">
          {BARS.map((h, i) => (
            <motion.span
              key={i}
              className={`flex-1 origin-bottom rounded-sm ${i === BARS.length - 1 ? "bg-accent" : "bg-accent/35"}`}
              style={{ height: `${h}%` }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-line bg-paper px-2 py-1.5 text-[11px]">
        <p className="mb-1 text-[10px] text-ink-soft">{c.low}</p>
        {[
          ["Gula aren", 2],
          ["Cup 16oz", 4],
        ].map(([n, s]) => (
          <div key={String(n)} className="flex justify-between text-ink">
            <span>{n}</span>
            <span className="font-mono text-edit">
              {s} {c.left}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CodeApp() {
  const { locale } = useLanguage();
  const c = COPY[locale];
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });

  const [file, setFile] = useState<FileId>("page");
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const [logs, setLogs] = useState<string[]>(["$ npm run dev", "✓ Ready in 1.2s"]);
  const [deploy, setDeploy] = useState<number | null>(null);
  const total = totalChars(FILES[file].lines);

  // Efek mengetik: tambah beberapa karakter per tick selama terlihat; selesai = pratinjau diperbarui.
  useEffect(() => {
    if (reduce) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShown(total);
      return;
    }
    if (!inView || shown >= total) return;
    const id = setTimeout(() => setShown((s) => Math.min(total, s + 4)), 22);
    return () => clearTimeout(id);
  }, [shown, total, inView, reduce]);

  // Log server yang terus masuk ke terminal.
  useEffect(() => {
    if (!inView || reduce) return;
    let i = 0;
    const id = setInterval(() => {
      setLogs((l) => [...l, LOGS[i++ % LOGS.length]].slice(-6));
    }, 2200);
    return () => clearInterval(id);
  }, [inView, reduce]);

  const openFile = (f: FileId) => {
    if (f === file) return;
    setFile(f);
    setShown(0);
    setRun((r) => r + 1);
  };

  const runCode = () => {
    setShown(total);
    setRun((r) => r + 1);
    setLogs((l) => [...l, "$ npm run build", "✓ Compiled in 2.1s"].slice(-6));
  };

  const startDeploy = () => {
    if (deploy !== null) return;
    setLogs((l) => [...l, "$ git push origin main"].slice(-6));
    animate(0, 100, {
      duration: 1.8,
      onUpdate: (v) => setDeploy(Math.round(v)),
      onComplete: () => {
        setLogs((l) => [...l, "✓ Deployed to production"].slice(-6));
        setTimeout(() => setDeploy(null), 1800);
      },
    });
  };

  const typing = shown < total;

  return (
    <div ref={ref} className="w-full overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_40px_90px_-40px_rgba(43,75,216,0.5)]">
      {/* Bilah judul */}
      <div className="flex items-center gap-3 border-b border-line bg-paper px-3 py-2">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        </span>
        <span className="flex-1 truncate text-center font-mono text-xs text-ink-soft">toko-dashboard</span>
        <button
          type="button"
          onClick={runCode}
          className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1 text-xs font-semibold text-ink transition-colors hover:border-ink active:scale-95"
        >
          <Play className="h-3 w-3 fill-current" /> {c.run}
        </button>
        <button
          type="button"
          onClick={startDeploy}
          className="relative inline-flex items-center gap-1 overflow-hidden rounded-md bg-accent px-2.5 py-1 text-xs font-semibold text-on-accent active:scale-95"
        >
          {deploy !== null && <span className="absolute inset-y-0 left-0 bg-white/30" style={{ width: `${deploy}%` }} aria-hidden />}
          <Rocket className="relative h-3 w-3" />
          <span className="relative">{deploy === null ? c.deploy : deploy < 100 ? `${c.deploying} ${deploy}%` : c.live}</span>
        </button>
      </div>

      {/* Tab file */}
      <div className="flex overflow-x-auto border-b border-line bg-paper/60" role="tablist" aria-label="Files">
        {(Object.keys(FILES) as FileId[]).map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={f === file}
            onClick={() => openFile(f)}
            className={`relative whitespace-nowrap px-3 py-2 font-mono text-[11px] transition-colors ${f === file ? "bg-panel text-ink" : "text-ink-soft hover:text-ink"}`}
          >
            {FILES[f].name.split("/").pop()}
            {f === file && <motion.span layoutId="code-tab" className="absolute inset-x-0 top-0 h-0.5 bg-accent" />}
          </button>
        ))}
      </div>

      {/* Kode */}
      <div className="min-h-[13.5rem] overflow-x-auto p-3 [scrollbar-width:none]" aria-hidden>
        <Code lines={FILES[file].lines} shown={shown} />
      </div>

      <div className="grid border-t border-line sm:grid-cols-2">
        {/* Terminal */}
        <div className="flex min-h-[11rem] flex-col justify-end bg-[#0D0E10] px-3 py-2 font-mono text-[11px] leading-[1.6]" aria-hidden>
          <p className="mb-auto pb-2 text-[10px] text-white/35">terminal</p>
          {logs.map((l, i) => (
            <motion.p
              key={`${l}-${i}-${logs.length}`}
              initial={i === logs.length - 1 && !reduce ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              className={`truncate ${l.startsWith("$") ? "text-white/90" : l.startsWith("✓") ? "text-emerald-400" : "text-white/55"}`}
            >
              {l}
            </motion.p>
          ))}
        </div>

        {/* Pratinjau */}
        <div className="relative bg-[radial-gradient(circle_at_50%_30%,color-mix(in_srgb,var(--color-accent)_10%,transparent),transparent_70%)] p-3" aria-hidden>
          <div className="mb-2 flex items-center gap-1.5 rounded-md border border-line bg-paper px-2 py-1 font-mono text-[10px] text-ink-soft">
            <span className={`h-1.5 w-1.5 rounded-full ${typing ? "animate-pulse bg-amber-500" : "bg-[#2FA36B]"}`} />
            localhost:3000/{file === "page" ? "dashboard" : file === "api" ? "api/orders" : "db"}
          </div>
          <div className={`transition-opacity duration-300 ${typing ? "opacity-40" : "opacity-100"}`}>
            <Preview file={file} run={run + (typing ? 0 : 1000)} />
          </div>
        </div>
      </div>
    </div>
  );
}
