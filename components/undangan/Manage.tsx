"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { sanitize } from "@/lib/scene/config";
import { ATTENDANCE, sanitizeDetails, type Guest, type Invitee, type Present } from "@/lib/undangan/details";
import type { Invitation } from "@/lib/undangan/store";
import { DRAFT, EVENT, OWNED, copy, loadOwned, write } from "./client";
import { downloadCsv } from "./csv";
import GuestList from "./GuestList";
import SheetSync from "./SheetSync";
import { primary, secondary } from "./scene/ui";

export default function Manage({ slug }: { slug: string }) {
  const router = useRouter();
  const [key] = useState(() => {
    const fromHash = location.hash.startsWith("#k=") ? location.hash.slice(3) : "";
    const saved = loadOwned();
    return fromHash || (saved?.slug === slug ? saved.key : "");
  });
  const [data, setData] = useState<{ invitation: Invitation; guests: Guest[]; invitees: Invitee[]; sheet: string; staff: string; present: Present[] | null } | null>(null);
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/undangan/${slug}`, { headers: { "x-kunci": key }, cache: "no-store" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return setMessage(body.message ?? "Gagal memuat.");
      setData(body); setMessage("");
    } catch { setMessage("Tidak ada koneksi. Coba lagi."); }
  }, [slug, key]);

  useEffect(() => { const t = setTimeout(refresh, 0); return () => clearTimeout(t); }, [refresh]);

  if (!data) return <p role="status" className="grid min-h-screen place-content-center bg-[#f7f1f9] px-6 text-center text-ink">{message || "Memuat…"}</p>;

  const { invitation, guests, invitees, sheet, staff, present } = data;
  const title = `${invitation.design.bride} & ${invitation.design.groom}`;
  const guestUrl = `${location.origin}/undangan/u/${slug}`;
  const bookUrl = `${guestUrl}/tamu`;
  const coming = guests.filter((g) => g.attendance === "hadir");
  function edit() {
    write(DRAFT, sanitize(invitation.design));
    write(EVENT, sanitizeDetails(invitation.details));
    write(OWNED, { slug, key });
    router.push("/undangan/buat");
  }
  function download() {
    const rows = [["Nama", "Kehadiran", "Jumlah", "Ucapan", "Waktu"], ...guests.map((g) => [g.name, ATTENDANCE[g.attendance], g.count, g.message, new Date(g.createdAt).toLocaleString("id-ID")])];
    downloadCsv(`buku-tamu-${slug}.csv`, rows);
  }
  const linkCard = (label: string, hint: string, url: string) => (
    <div className="grid gap-2 rounded-2xl bg-white p-4">
      <p className="font-semibold">{label}</p>
      <p className="text-xs text-muted">{hint}</p>
      <p className="break-all text-sm">{url}</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={secondary} onClick={async () => (await copy(url)) && setMessage("Tautan disalin.")}>Salin</button>
        <a className={secondary} href={url} target="_blank" rel="noopener noreferrer">Buka</a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-16 pt-6 text-ink">
      <div className="mx-auto grid max-w-xl gap-4">
        <h1 className="text-center text-3xl">{title}</h1>
        {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
        <div className="grid grid-cols-3 gap-2 text-center">
          {[["Orang hadir", coming.reduce((n, g) => n + g.count, 0)], ["Konfirmasi", guests.length], ["Berhalangan", guests.filter((g) => g.attendance === "tidak").length]].map(([label, n]) => (
            <div key={label} className="rounded-2xl bg-white p-3"><p className="font-serif text-3xl">{n}</p><p className="text-xs text-muted">{label}</p></div>
          ))}
        </div>
        <button type="button" className={primary} onClick={edit}>Ubah undangan</button>
        <GuestList slug={slug} ownerKey={key} title={title} guestUrl={guestUrl} initial={invitees} guests={guests} present={present ?? []} />
        {linkCard("Absensi hari H (petugas)", present ? `${present.length} undangan sudah datang. Buka tautan ini di Safari (iPhone) atau Chrome (Android) pada HP petugas, lalu pindai QR tamu dengan kamera.` : "Belum aktif: jalankan supabase/absensi.sql di Supabase.", `${location.origin}/undangan/hadir/${slug}#p=${staff}`)}
        <SheetSync slug={slug} ownerKey={key} initial={sheet} />
        {linkCard("Tautan undangan", "Dikirim ke tamu: animasi, detail acara, dan buku tamu.", guestUrl)}
        {linkCard("Tautan buku tamu saja", "Untuk di meja penerima tamu atau dijadikan QR.", bookUrl)}
        <div className="grid gap-2">
          <div className="flex items-center gap-2">
            <h2 className="mr-auto text-2xl">Buku tamu</h2>
            <button type="button" className="min-h-11 px-2 text-sm underline" onClick={refresh}>Muat ulang</button>
            {guests.length > 0 && <button type="button" className={secondary} onClick={download}>Unduh Excel</button>}
          </div>
          {guests.length === 0 && <p className="rounded-2xl bg-white p-4 text-sm text-muted">Belum ada tamu yang mengisi.</p>}
          {guests.map((g, i) => (
            <div key={i} className="rounded-2xl bg-white p-4">
              <p className="font-semibold">{g.name}</p>
              <p className="text-xs text-muted">{ATTENDANCE[g.attendance]}{g.count > 0 && ` · ${g.count} orang`}</p>
              {g.message && <p className="mt-1 whitespace-pre-line break-words text-sm">{g.message}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
