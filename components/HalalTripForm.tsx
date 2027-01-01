"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { priceText, type Booking } from "@/lib/halal-trip-booking";
import { SITE } from "@/lib/site";

const field = "mt-1 w-full rounded-xl border border-gold/30 bg-night px-4 py-3 text-white";
const gold = "rounded-full bg-gradient-to-br from-[#f0cd82] via-gold to-[#a67a25] px-6 py-4 text-center font-semibold text-ink disabled:opacity-50";
const wa = (text: string) => `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;

const FIELDS = [
  { name: "husband", label: "Nama suami / calon suami", type: "text", max: 60 },
  { name: "wife", label: "Nama istri / calon istri", type: "text", max: 60 },
  { name: "phone", label: "Nomor WhatsApp", type: "tel", max: 18 },
  { name: "city", label: "Kota asal", type: "text", max: 60 },
  { name: "date", label: "Rencana tanggal berangkat", type: "date", max: 10 },
];

interface Option { id: string; name: string; duration: string; price: number | null }

export default function HalalTripForm({ trips, initial, account }: { trips: Option[]; initial: string; account: ReactNode }) {
  const [done, setDone] = useState<Omit<Booking, "id" | "createdAt"> | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/halal-trip/daftar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message ?? "Gagal mengirim.");
      setDone(body);
      scrollTo({ top: 0 });
    } catch (err) { setMessage(err instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (err as Error).message); }
    finally { setBusy(false); }
  }

  if (done) {
    const text = [
      "Assalamu’alaikum Alifatimah, saya sudah daftar Halal Trip.", "",
      `Paket: ${done.trip}${done.duration ? ` (${done.duration})` : ""}, ${priceText(done.price)}`,
      `Suami: ${done.husband}`, `Istri: ${done.wife}`, `Kota: ${done.city}`, `Rencana berangkat: ${done.date}`,
    ].join("\n");
    return (
      <div role="status" className="grid gap-5">
        <div className="rounded-2xl border border-gold/30 bg-white/[.04] p-6 text-center">
          <h2 className="text-3xl">Pendaftaran terkirim</h2>
          <p className="mt-3 text-lav/80">{done.trip} · {priceText(done.price)}</p>
          <p className="mt-2 text-sm text-white/60">Lanjutkan konfirmasi ke admin lewat WhatsApp.</p>
        </div>
        <a className={gold} href={wa(text)} target="_blank" rel="noopener noreferrer">Konfirmasi lewat WhatsApp</a>
        {account}
      </div>
    );
  }

  if (!trips.length) {
    return (
      <div className="grid gap-4 text-center">
        <p className="text-lav/80">Formulir belum bisa dipakai. Silakan daftar lewat WhatsApp.</p>
        <a className={gold} href={wa("Assalamu’alaikum Alifatimah, saya mau daftar Halal Trip.")} target="_blank" rel="noopener noreferrer">Daftar lewat WhatsApp</a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-gold/30 bg-white/[.04] p-6 sm:p-8">
      <label className="text-sm text-lav/80">Paket / tujuan
        <select name="trip" required defaultValue={initial} className={field}>
          <option value="" disabled>Pilih paket</option>
          {trips.map((t) => <option key={t.id} value={t.id}>{t.name}{t.duration && ` · ${t.duration}`} · {priceText(t.price)}</option>)}
        </select>
      </label>
      {FIELDS.map((f) => (
        <label key={f.name} className="text-sm text-lav/80">{f.label}
          <input name={f.name} type={f.type} required maxLength={f.max} className={field}
            pattern={f.type === "tel" ? "\\+?[0-9 \\-]{9,18}" : undefined}
            style={f.type === "date" ? { colorScheme: "dark" } : undefined} />
        </label>
      ))}
      <label className="text-sm text-lav/80">Catatan (boleh kosong)
        <textarea name="note" rows={3} maxLength={500} className={field} />
      </label>
      {message && <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-sm text-ink">{message}</p>}
      <button type="submit" className={gold} disabled={busy}>{busy ? "Mengirim…" : "Daftar / Booking"}</button>
      <p className="text-center text-xs text-white/50">Data ini hanya dipakai admin Alifatimah untuk mengurus booking kalian.</p>
    </form>
  );
}
