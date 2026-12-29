import type { Metadata } from "next";
import Link from "next/link";
import { waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Undangan Digital Islami",
  description: "Buat undangan pernikahan digital Islami dari HP, lengkap dengan RSVP dan buku tamu.",
};

const STEPS = [
  ["1. Isi data", "Nama mempelai, cerita, agenda, dan tempat acara."],
  ["2. Unggah foto", "Sampul, mempelai, love story, dan galeri."],
  ["3. Bagikan", "Kirim tautan ke tamu lewat WhatsApp dan pantau buku tamu."],
];

export default function UndanganPage() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-16 text-center">
      <p className="text-xs uppercase tracking-[.3em] text-gold">Alifatimah</p>
      <h1 className="mt-4 text-5xl">Undangan <em>Digital</em></h1>
      <p className="mt-4 text-white/70">Undangan Islami dengan foto Anda sendiri, konfirmasi kehadiran, dan buku tamu. Semua bisa diisi dari HP.</p>
      <div className="mx-auto mt-8 grid max-w-md gap-3 sm:grid-cols-2">
        <Link href="/undangan/masuk" className="grid min-h-16 place-content-center rounded-2xl bg-gradient-to-br from-[#f0cd82] to-gold px-6 font-semibold text-ink">Saya Klien<span className="text-xs font-normal">Masuk dengan kode akses</span></Link>
        <Link href="/undangan/admin" className="grid min-h-16 place-content-center rounded-2xl border border-gold px-6 font-semibold">Saya Admin<span className="text-xs font-normal text-white/70">Masuk dengan kata sandi</span></Link>
      </div>
      <p className="mt-3 text-sm text-white/60">Belum punya kode? <a className="underline" href={waLink("general")} target="_blank" rel="noopener noreferrer">Minta lewat WhatsApp</a></p>
      <ol className="mt-10 grid gap-3 text-left sm:grid-cols-3">
        {STEPS.map(([title, text]) => <li key={title} className="rounded-2xl border border-gold/30 p-5"><b className="block font-serif text-xl">{title}</b><span className="mt-1 block text-sm text-white/60">{text}</span></li>)}
      </ol>
    </section>
  );
}
