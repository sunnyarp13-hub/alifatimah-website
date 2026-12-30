import type { Metadata } from "next";
import AffiliateForm from "@/components/AffiliateForm";
import Link from "next/link";
import { PageHero } from "@/components/sections";
import { Container, SectionHead } from "@/components/ui";
import { AFFILIATE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Alifatimah Affiliate",
  description: `Program affiliate Alifatimah: daftar gratis, rekomendasikan paket wedding Islami, dapatkan komisi ${AFFILIATE.commission} per closing.`,
};

const STEPS = [
  { title: "Daftar Gratis", text: "Isi formulir, lalu kirim lewat WhatsApp. Admin mencatat kamu sebagai affiliate." },
  { title: "Rekomendasikan", text: "Ceritakan Alifatimah ke teman, keluarga, komunitas, atau pengikut media sosialmu." },
  { title: "Kirim Referral", text: "Sudah ada yang tertarik? Kirim datanya lewat formulir Kirim Referral sebelum mereka booking." },
  { title: "Terima Komisi", text: "Setelah klien booking dan melunasi pembayaran, komisi ditransfer ke rekeningmu." },
];

const TERMS = [
  "Terbuka untuk siapa saja, baik klien Alifatimah maupun bukan.",
  "Gratis. Tidak ada biaya daftar, iuran, atau kewajiban membeli.",
  "Satu tingkat: komisi hanya dari penjualan paket, bukan dari mengajak orang menjadi affiliate.",
  `Komisi ${AFFILIATE.commission} untuk setiap closing ${AFFILIATE.packageLabel}. Komisi paket lain dikonfirmasi admin sebelum klien booking.`,
  "Komisi dibayarkan setelah klien melunasi pembayaran. Booking yang batal tidak mendapat komisi.",
  "Referral dihitung untuk affiliate yang pertama mengirimkannya, dan belum pernah menghubungi Alifatimah sebelumnya.",
  "Promosikan dengan jujur: jangan menjanjikan harga, diskon, atau fasilitas di luar informasi resmi.",
];

export default function AffiliatePage() {
  return (
    <>
      <PageHero eyebrow="5 Program Solusi · Mitra Syiar" title={<>Bantu Orang Menikah, <em>Dapat Komisi</em></>}
        text={`Daftar gratis, rekomendasikan Alifatimah, dan dapatkan ${AFFILIATE.commission} untuk setiap closing ${AFFILIATE.packageLabel}.`} />

      <section className="on-light bg-[#faf6fc] py-20">
        <Container>
          <SectionHead light eyebrow="Cara Kerja" title={<>Empat Langkah <em>Sederhana</em></>} />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-deep/10 bg-white p-7 shadow-sm">
                <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-deep font-serif text-2xl text-gold">{i + 1}</span>
                <h3 className="mb-2 text-2xl text-deep">{s.title}</h3>
                <p className="leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="bg-ink py-20">
        <Container narrow>
          <SectionHead eyebrow="Gabung" title={<>Mulai <em>Sekarang</em></>} />
          <AffiliateForm />
          <h2 className="mb-4 mt-14 text-3xl">Ketentuan</h2>
          <ul className="grid list-disc gap-2 pl-5 leading-relaxed text-lav/80 marker:text-gold">
            {TERMS.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <p className="mt-12 text-center">
            <Link href="/program" className="text-sm text-gold hover:underline">← Lihat 5 Program Solusi</Link>
          </p>
        </Container>
      </section>
    </>
  );
}
