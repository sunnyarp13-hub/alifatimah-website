import type { Metadata } from "next";
import Link from "next/link";
import { waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Undangan Digital Islami",
  description: "Buat undangan pernikahan digital Islami dari HP, lengkap dengan RSVP dan buku tamu.",
};

const STEPS = [
  ["1. Isi data", "Nama, tanggal, jam, dan tempat acara."],
  ["2. Pilih tampilan", "Tema, baju pengantin, dan warnanya."],
  ["3. Bagikan", "Kirim tautan ke tamu lewat WhatsApp dan pantau buku tamu."],
];

export default function UndanganPage() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-16 text-center">
      <p className="text-xs uppercase tracking-[.3em] text-gold">Alifatimah</p>
      <h1 className="mt-4 text-5xl">Undangan <em>Digital</em></h1>
      <p className="mt-4 text-white/70">Undangan animasi Islami, konfirmasi kehadiran, dan buku tamu. Semua bisa diisi dari HP.</p>
      <Link href="/undangan/buat" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-gradient-to-br from-[#f0cd82] to-gold px-8 font-semibold text-ink">Buat Undangan Sekarang</Link>
      <p className="mt-3 text-sm text-white/60">Khusus klien Alifatimah, dengan kode akses. <a className="underline" href={waLink("general")} target="_blank" rel="noopener noreferrer">Minta kode lewat WhatsApp</a></p>
      <ol className="mt-10 grid gap-3 text-left sm:grid-cols-3">
        {STEPS.map(([title, text]) => <li key={title} className="rounded-2xl border border-gold/30 p-5"><b className="block font-serif text-xl">{title}</b><span className="mt-1 block text-sm text-white/60">{text}</span></li>)}
      </ol>
      <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
        <Link href="/undangan/tema" className="underline">Lihat contoh tema</Link>
        <Link href="/undangan/studio" className="underline">Studio desain</Link>
      </div>
    </section>
  );
}
