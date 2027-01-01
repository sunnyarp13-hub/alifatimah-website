"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { sanitize } from "@/lib/scene/config";
import { ATTENDANCE, isWishOnly, sanitizeDetails, type Guest, type Invitee, type Present } from "@/lib/undangan/details";
import type { Invitation } from "@/lib/undangan/store";
import { DRAFT, EVENT, MANAGED, OWNED, loadOwned, write } from "./client";
import CopyButton from "./CopyButton";
import PhotoEditor from "./PhotoEditor";
import { saveSongDraft } from "./songDraft";
import { usePhotos } from "./photos";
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
  const [mine] = useState(() => ({ slug, key }));
  const { source, photos, setPhotos, error: photoError } = usePhotos(mine);
  const [updated, setUpdated] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/undangan/${slug}`, { headers: { "x-kunci": key }, cache: "no-store" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return setMessage(body.message ?? "Gagal memuat.");
      write(MANAGED, { slug, key });
      setData(body); setUpdated(new Date().toLocaleTimeString("id-ID"));
    } catch { setMessage("Tidak ada koneksi. Coba lagi."); }
  }, [slug, key]);

  // Angka diperbarui sendiri selama halaman terbuka di layar.
  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const again = setInterval(() => document.visibilityState === "visible" && refresh(), 10_000);
    return () => { clearTimeout(first); clearInterval(again); };
  }, [refresh]);

  if (!data) return <p role="status" className="grid min-h-screen place-content-center bg-[#f7f1f9] px-6 text-center text-ink">{message || "Memuat…"}</p>;

  const { invitation, guests, invitees, sheet, staff, present } = data;
  const title = `${invitation.design.bride} & ${invitation.design.groom}`;
  const guestUrl = `${location.origin}/undangan/${slug}`;
  const bookUrl = `${guestUrl}/tamu`;
  // Jawaban terakhir tiap nama yang dihitung.
  const latest = [...new Map([...guests].reverse().filter((g) => !isWishOnly(g)).map((g) => [g.name.toLowerCase(), g])).values()];
  const answered = new Set(latest.map((g) => g.name.toLowerCase()));
  const arrived = present ?? [];
  const vips = new Set(invitees.filter((g) => g.vip).map((g) => g.name.toLowerCase()));
  const stats: [string, number | string][] = [
    ["Tamu diundang", invitees.length],
    ["Akan hadir (orang)", latest.filter((g) => g.attendance === "hadir").reduce((n, g) => n + g.count, 0)],
    ["Berhalangan", latest.filter((g) => g.attendance === "tidak").length],
    ["Belum konfirmasi", invitees.filter((g) => !answered.has(g.name.toLowerCase())).length],
    ["Sudah datang (orang)", arrived.reduce((n, p) => n + p.count, 0)],
    ["VIP datang", `${arrived.filter((p) => vips.has(p.name.toLowerCase())).length}/${vips.size}`],
    ["Suvenir diambil", arrived.filter((p) => p.souvenir).length],
    ["Ucapan", guests.filter((g) => g.message).length],
  ];
  async function edit() {
    // Lagu draf milik undangan lain tidak boleh ikut terunggah ke sini.
    await saveSongDraft(null);
    write(DRAFT, sanitize(invitation.design));
    write(EVENT, sanitizeDetails(invitation.details));
    write(OWNED, { slug, key });
    router.push("/undangan/buat");
  }
  async function report(format: "pdf" | "xlsx") {
    setMessage("");
    try {
      const res = await fetch(`/api/undangan/${slug}/laporan?format=${format}`, { headers: { "x-kunci": key }, cache: "no-store" });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url; a.download = `laporan-${slug}.${format}`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch { setMessage("Gagal membuat laporan. Coba lagi."); }
  }
  const linkCard = (label: string, hint: string, url: string) => (
    <div className="grid gap-2 rounded-2xl bg-white p-4">
      <p className="font-semibold">{label}</p>
      <p className="text-xs text-muted">{hint}</p>
      <p className="break-all text-sm">{url}</p>
      <div className="grid grid-cols-2 gap-2">
        <CopyButton text={url} label="Salin" className={secondary} />
        <a className={secondary} href={url} target="_blank" rel="noopener noreferrer">Buka</a>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-16 pt-6 text-ink">
      <div className="mx-auto grid max-w-xl gap-4">
        <h1 className="text-center text-3xl">{title}</h1>
        {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
        <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          {stats.map(([label, n]) => (
            <div key={label} className="rounded-2xl bg-white p-3"><p className="font-serif text-3xl">{n}</p><p className="text-xs text-muted">{label}</p></div>
          ))}
        </div>
        <p className="text-center text-xs text-muted">Diperbarui otomatis · terakhir {updated}</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={secondary} onClick={() => report("pdf")}>Laporan PDF (1 halaman)</button>
          <button type="button" className={secondary} onClick={() => report("xlsx")}>Laporan Excel</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={primary} onClick={edit}>Ubah undangan</button>
          <button type="button" className={primary} onClick={() => { const box = document.getElementById("foto") as HTMLDetailsElement | null; if (box) { box.open = true; box.scrollIntoView({ behavior: "smooth" }); } }}>Ganti foto</button>
        </div>
        <p className="-mt-2 text-center text-xs text-muted">Sudah terbit pun tetap bisa diubah. Tautan undangan tidak berubah.</p>
        <GuestList slug={slug} ownerKey={key} title={title} guestUrl={guestUrl} initial={invitees} guests={guests} present={present ?? []} />
        <SheetSync slug={slug} ownerKey={key} initial={sheet} />
        <details id="foto" className="scroll-mt-20 rounded-2xl bg-white p-4" open>
          <summary className="min-h-11 cursor-pointer py-2 text-2xl">Foto undangan</summary>
          <p className="mb-3 text-sm text-muted">Foto langsung tersimpan begitu dipilih. Tidak perlu diterbitkan ulang.</p>
          {photoError ? <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm">Galeri belum aktif: jalankan supabase/fitur-baru.sql di Supabase.</p> : <PhotoEditor source={source} photos={photos} onChange={setPhotos} />}
        </details>
        {linkCard("Absensi hari H (petugas)", present ? `${present.length} undangan sudah datang. Buka tautan ini di Safari (iPhone) atau Chrome (Android) pada HP petugas, lalu pindai QR tamu dengan kamera.` : "Belum aktif: jalankan supabase/fitur-baru.sql di Supabase.", `${location.origin}/undangan/hadir/${slug}#p=${staff}`)}
        {linkCard("Layar sapa", "Buka di laptop atau TV dekat pintu masuk: nama tamu muncul begitu petugas menandai hadir.", `${location.origin}/undangan/sapa/${slug}#p=${staff}`)}
        {linkCard("Tautan undangan", "Dikirim ke tamu: undangan, konfirmasi hadir, dan ucapan.", guestUrl)}
        {linkCard("Tautan buku tamu saja", "Untuk di meja penerima tamu atau dijadikan QR.", bookUrl)}
        <div className="grid gap-2">
          <div className="flex items-center gap-2">
            <h2 className="mr-auto text-2xl">Jawaban & ucapan</h2>
            <button type="button" className="min-h-11 px-2 text-sm underline" onClick={refresh}>Muat ulang</button>
          </div>
          {guests.length === 0 && <p className="rounded-2xl bg-white p-4 text-sm text-muted">Belum ada tamu yang mengisi.</p>}
          {guests.map((g, i) => (
            <div key={i} className="rounded-2xl bg-white p-4">
              <p className="font-semibold">{g.name}</p>
              <p className="text-xs text-muted">{isWishOnly(g) ? "Ucapan" : ATTENDANCE[g.attendance]}{g.count > 0 && ` · ${g.count} orang`}{g.reason && ` · ${g.reason}`}</p>
              {g.message && <p className="mt-1 whitespace-pre-line break-words text-sm">{g.message}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
