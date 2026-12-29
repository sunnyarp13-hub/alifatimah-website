"use client";

import { useEffect, useState } from "react";
import { loadStaffKey, type StaffData } from "./staff";

/** Layar besar di pintu masuk: menyapa tamu yang baru dicatat petugas. */
export default function Greeting({ slug }: { slug: string }) {
  const [key] = useState(() => loadStaffKey(slug));
  const [data, setData] = useState<StaffData | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>, alive = true;
    async function poll() {
      try {
        const res = await fetch(`/api/undangan/${slug}/hadir`, { cache: "no-store", headers: { "x-kunci": key } });
        const body = await res.json().catch(() => ({}));
        if (!alive) return;
        if (res.ok) { setData(body); setMessage(""); }
        else setMessage(body.message ?? "Gagal memuat.");
      } catch { if (alive) setMessage("Tidak ada koneksi. Mencoba lagi…"); }
      if (alive) timer = setTimeout(poll, 4000);
    }
    poll();
    return () => { alive = false; clearTimeout(timer); };
  }, [slug, key]);

  const latest = data?.present[0];
  const guest = data?.invitees.find((g) => g.name.toLowerCase() === latest?.name.toLowerCase());

  return (
    <div className="fixed inset-0 z-[60] grid place-content-center justify-items-center gap-4 overflow-y-auto bg-[radial-gradient(circle_at_50%_30%,#4a1f5c,#14101a_70%)] px-8 py-10 text-center text-white">
      <p className="text-sm uppercase tracking-[.3em] text-gold">Selamat datang</p>
      <h1 className="text-3xl md:text-5xl">{data?.title ?? "…"}</h1>
      {latest ? (
        <div key={latest.name} role="status" className="mt-6 grid justify-items-center gap-3">
          {guest?.vip && <p className="rounded-full bg-gold px-5 py-1 text-lg font-bold text-ink">VIP</p>}
          <p className="break-words font-serif text-5xl leading-tight md:text-8xl">{latest.name}</p>
          {guest?.table && <p className="text-2xl md:text-4xl">Meja {guest.table}</p>}
        </div>
      ) : <p className="mt-6 text-xl text-white/70">Menunggu tamu pertama</p>}
      {message && <p role="alert" className="mt-6 rounded-xl bg-amber-100 px-3 py-2 text-sm text-ink">{message}</p>}
    </div>
  );
}
