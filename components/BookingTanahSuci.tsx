"use client";

import type { FormEvent } from "react";
import { SITE } from "@/lib/site";
import { TANAH_SUCI, TRAVELS } from "@/lib/tanah-suci";

const field = "mt-1 w-full rounded-xl border border-gold/30 bg-night px-4 py-3 text-white disabled:opacity-60";

const FIELDS = [
  { name: "Nama calon pengantin pria", type: "text" },
  { name: "Nama calon pengantin wanita", type: "text" },
  { name: "Nomor WhatsApp", type: "tel" },
  { name: "Kota", type: "text" },
  { name: "Rencana tanggal berangkat umroh", type: "date" },
];

const TITLES = {
  cek: `Halo Alifatimah, saya ingin cek ketersediaan tanggal umroh untuk program ${TANAH_SUCI.title}.`,
  booking: `Halo Alifatimah, saya ingin daftar / booking program ${TANAH_SUCI.title}.`,
};

/** Tidak menyimpan data: isian disusun jadi pesan WhatsApp untuk ditindaklanjuti admin. */
export default function BookingTanahSuci() {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "cek" ? "cek" : "booking";
    const data = new FormData(e.currentTarget);
    const lines = FIELDS.map((f) => `${f.name}: ${String(data.get(f.name) ?? "").trim()}`);
    lines.push(`Travel: ${data.get("Travel") || "belum dipilih"}`);
    const text = [TITLES[action], "", ...lines].join("\n");
    window.open(`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  const button = "rounded-full px-6 py-4 font-semibold";
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-gold/30 bg-white/[.04] p-6 sm:p-8">
      {FIELDS.map((f) => (
        <label key={f.name} className="block text-sm text-lav/80">
          {f.name}
          <input className={field} name={f.name} type={f.type} required
            pattern={f.type === "tel" ? "[0-9+ \\-]{9,18}" : undefined}
            style={f.type === "date" ? { colorScheme: "dark" } : undefined} />
        </label>
      ))}
      <label className="block text-sm text-lav/80">
        Pilihan travel
        <select className={field} name="Travel" disabled={TRAVELS.length === 0} defaultValue="">
          <option value="">{TRAVELS.length ? "Pilih travel" : "Pilihan travel menyusul"}</option>
          {TRAVELS.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="submit" value="cek" className={`${button} border border-white/30 text-white hover:bg-white/10`}>Cek ketersediaan tanggal</button>
        <button type="submit" value="booking" className={`${button} bg-gradient-to-br from-[#f0cd82] via-gold to-[#a67a25] text-ink hover:brightness-110`}>Daftar / Booking</button>
      </div>
      <p className="text-center text-xs text-white/50">WhatsApp akan terbuka berisi data di atas. Tekan kirim di sana. Tanggal baru pasti setelah dikonfirmasi admin.</p>
    </form>
  );
}
