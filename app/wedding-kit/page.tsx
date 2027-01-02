import type { Metadata } from "next";
import Link from "next/link";
import { waText } from "@/components/Program";
import { PageHero } from "@/components/sections";
import { Container, SectionHead } from "@/components/ui";
import { LESSONS, SECTIONS, WEDDING_KIT } from "@/lib/wedding-kit";

export const metadata: Metadata = {
  title: `${WEDDING_KIT.name} — Checklist Persiapan Nikah`,
  description: WEDDING_KIT.description,
  openGraph: { title: `${WEDDING_KIT.name} — Checklist Persiapan Nikah`, description: WEDDING_KIT.description },
};

const FEATURES = [
  { title: "Checklist A sampai Z", text: SECTIONS.map((s) => s.title).join(" · ") },
  { title: `${LESSONS.length} materi persiapan pribadi`, text: "Dibaca berurutan: niat, ilmu, mental, sosial, kesehatan, sampai keuangan dan urusan rumah tangga." },
  { title: "Hitung tamu & budget", text: "Perkiraan porsi, pembagian dana, dan catatan yang sudah dibayar." },
];

export default function WeddingKitPage() {
  return (
    <>
      <PageHero eyebrow="Checklist persiapan nikah" title={<>Wedding <em>Kit</em></>}
        text={`${WEDDING_KIT.tagline} Dari niat, ilmu, mental, keluarga, KUA, mahar, vendor, sampai budget.`} />
      <div className="bg-ink px-5 pb-14">
        <div className="mx-auto grid max-w-md gap-3 sm:grid-cols-2">
          <Link href={`${WEDDING_KIT.href}/masuk`} className="grid min-h-16 place-content-center rounded-2xl bg-gradient-to-br from-[#f0cd82] to-gold px-6 text-center font-semibold text-ink">Saya Klien<span className="text-xs font-normal">Masuk dengan kode akses</span></Link>
          <Link href={`${WEDDING_KIT.href}/admin`} className="grid min-h-16 place-content-center rounded-2xl border border-gold px-6 text-center font-semibold">Saya Admin<span className="text-xs font-normal text-white/70">Masuk dengan kata sandi</span></Link>
        </div>
        <p className="mt-4 text-center text-sm text-lav/70">Belum punya kode? <a className="font-semibold text-gold underline" href={waText(WEDDING_KIT.askCode)} target="_blank" rel="noopener noreferrer">Minta ke admin lewat WhatsApp</a></p>
      </div>

      <section className="on-light bg-[#faf6fc] py-16">
        <Container narrow>
          <SectionHead light eyebrow="Isinya" title={<>Apa yang <em>kamu dapat?</em></>} />
          <ul className="grid gap-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-2xl border border-deep/10 bg-white p-5">
                <p className="font-serif text-2xl font-semibold text-deep">{f.title}</p>
                <p className="text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
