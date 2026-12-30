"use client";

import { useState, type FormEvent } from "react";
import { SITE } from "@/lib/site";

const field = "mt-1 w-full rounded-xl border border-gold/30 bg-night px-4 py-3 text-white";

type Field = { name: string; label: string; type?: "tel" | "date"; optional?: boolean; placeholder?: string };

const FORMS: Record<"daftar" | "referral", { tab: string; title: string; button: string; consent: string; fields: Field[] }> = {
  daftar: {
    tab: "Daftar Affiliate",
    title: "Halo Alifatimah, saya ingin daftar Alifatimah Affiliate.",
    button: "Daftar lewat WhatsApp",
    consent: "Saya setuju dengan ketentuan Alifatimah Affiliate.",
    fields: [
      { name: "Nama", label: "Nama lengkap" },
      { name: "No. WhatsApp", label: "Nomor WhatsApp", type: "tel", placeholder: "08…" },
      { name: "Kota", label: "Kota / kecamatan" },
      { name: "Media sosial", label: "Akun Instagram / TikTok", optional: true },
    ],
  },
  referral: {
    tab: "Kirim Referral",
    title: "Halo Alifatimah, saya affiliate dan ingin mengirim referral.",
    button: "Kirim referral lewat WhatsApp",
    consent: "Calon pengantin sudah setuju datanya saya bagikan ke Alifatimah untuk dihubungi.",
    fields: [
      { name: "Nama affiliate", label: "Nama kamu (affiliate)" },
      { name: "No. WhatsApp affiliate", label: "Nomor WhatsApp kamu", type: "tel", placeholder: "08…" },
      { name: "Nama calon pengantin", label: "Nama calon pengantin" },
      { name: "No. WhatsApp calon pengantin", label: "Nomor WhatsApp calon pengantin", type: "tel", placeholder: "08…" },
      { name: "Rencana tanggal", label: "Rencana tanggal acara", type: "date", optional: true },
    ],
  },
};

/** Tidak menyimpan data: isian disusun jadi pesan WhatsApp untuk dicatat manual oleh admin. */
export default function AffiliateForm() {
  const [mode, setMode] = useState<keyof typeof FORMS>("daftar");
  const form = FORMS[mode];

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const lines = form.fields.map((f) => `${f.name}: ${String(data.get(f.name) ?? "").trim() || "-"}`);
    const text = [form.title, "", ...lines, "", form.consent].join("\n");
    window.open(`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="rounded-3xl border border-gold/30 bg-white/[.04] p-6 sm:p-8">
      <div className="mb-6 grid grid-cols-2 gap-2" role="group" aria-label="Pilih formulir">
        {(Object.keys(FORMS) as (keyof typeof FORMS)[]).map((key) => (
          <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}
            className={`rounded-full border px-3 py-3 text-sm font-semibold transition ${mode === key ? "border-gold bg-gold text-ink" : "border-gold/30 text-white/80 hover:border-gold"}`}>
            {FORMS[key].tab}
          </button>
        ))}
      </div>
      <form key={mode} onSubmit={submit} className="grid gap-4">
        {form.fields.map((f) => (
          <label key={f.name} className="block text-sm text-lav/80">
            {f.label}{f.optional && " (opsional)"}
            <input className={field} name={f.name} type={f.type ?? "text"} required={!f.optional} placeholder={f.placeholder}
              pattern={f.type === "tel" ? "[0-9+ \\-]{9,18}" : undefined} />
          </label>
        ))}
        <label className="flex items-start gap-3 text-sm text-lav/80">
          <input type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-[#d6a84f]" />
          {form.consent}
        </label>
        <button type="submit" className="rounded-full bg-gradient-to-br from-[#f0cd82] via-gold to-[#a67a25] px-7 py-4 font-semibold text-ink hover:brightness-110">
          {form.button}
        </button>
        <p className="text-center text-xs text-white/50">WhatsApp akan terbuka berisi data di atas. Tekan kirim di sana.</p>
      </form>
    </div>
  );
}
