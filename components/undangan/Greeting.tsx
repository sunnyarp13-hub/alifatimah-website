"use client";

import { vipLabel } from "@/lib/undangan/details";
import { useEffect, useState } from "react";
import { lookFonts } from "./fonts";
import Party from "./Party";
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

  // Nama panjang dikecilkan supaya tetap muat di satu layar.
  const length = latest?.name.length ?? 0, fit = length > 30 ? 0.55 : length > 14 ? 0.72 : 1;
  // Ukuran huruf mengikuti lebar dan tinggi layar, supaya muat di laptop maupun TV tanpa digulir.
  const size = (vw: number, vh: number) => ({ fontSize: `min(${vw}vw, ${vh}vh)` });
  const script = { fontFamily: "var(--f-greatvibes), cursive" }, caps = { fontFamily: "var(--f-cinzel), serif" }, serif = { fontFamily: "var(--f-playfair), serif" };

  return (
    <div className={`${lookFonts} fixed inset-0 z-[60] overflow-y-auto bg-[radial-gradient(circle_at_50%_30%,#4a1f5c,#14101a_70%)] text-center text-white`}>
      <Party burst={latest ? `${latest.name}|${latest.createdAt}` : ""} />
      <div className="relative flex min-h-full flex-col items-center justify-center px-8 py-6 [perspective:1100px]">
      <div className="sapa-ayun flex w-full flex-col items-center">
        <p className="uppercase tracking-[.35em] text-gold" style={{ ...caps, ...size(5, 4.2) }}>Kedua Mempelai</p>
        <h1 className="sapa-3d-emas mt-[2.5vh] break-words leading-[1.3] text-[#f3dfa6]" style={{ ...script, ...size(7, 7.5) }}>{data?.title ?? "…"}</h1>
        <div aria-hidden className="my-[2vh] h-px w-2/5 bg-gradient-to-r from-transparent via-gold to-transparent" />
        <p className="sapa-3d font-semibold uppercase leading-tight tracking-[.12em]" style={{ ...caps, ...size(8, 10) }}>Selamat Datang</p>
        {latest ? (
          <div key={latest.name} role="status" className="sapa-muncul mt-[3vh] grid justify-items-center gap-[1.5vh]">
            {vipLabel(guest) && <p className="rounded-full bg-gold px-6 py-1 font-bold text-ink" style={size(4.5, 3.5)}>{vipLabel(guest)}</p>}
            <p className="sapa-3d break-words font-semibold leading-tight" style={{ ...serif, ...size(18 * fit, 21 * fit) }}>{latest.name}</p>
          </div>
        ) : <p className="mt-[4vh] text-xl text-white/70">Menunggu tamu pertama</p>}
        {message && <p role="alert" className="mt-6 rounded-xl bg-amber-100 px-3 py-2 text-sm text-ink">{message}</p>}
      </div>
      </div>
    </div>
  );
}
