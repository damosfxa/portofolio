"use client";

import { useEffect, useState } from "react";

/** Jam sekarang di Sleman (WIB), diperbarui tiap 30 detik. Kosong sampai mount supaya tidak beda dengan HTML server. */
export function LocalTime() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date()).replace(".", ":");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(fmt());
    const id = setInterval(() => setNow(fmt()), 30_000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{now ?? "--:--"} WIB</span>;
}
