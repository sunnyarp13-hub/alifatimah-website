import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BudgetPlanner, Checklist, GuestCalc } from "@/components/WeddingKit";
import WeddingKitLogout from "@/components/WeddingKitLogout";
import { waText } from "@/components/Program";
import { PageHero } from "@/components/sections";
import { Button, Container, SectionHead } from "@/components/ui";
import { REFERENCES, TIMELINE, WEDDING_KIT } from "@/lib/wedding-kit";
import { hasAccess } from "@/lib/wedding-kit-access";

export const metadata: Metadata = { title: `${WEDDING_KIT.name}-ku`, robots: { index: false, follow: false } };

const consult = waText("Assalamu’alaikum Alifatimah, saya sedang menyiapkan pernikahan lewat Wedding Kit dan ingin konsultasi.");

export default function Page() {
  return (
    <Suspense fallback={<p className="min-h-screen bg-ink py-24 text-center text-lav/70">Memuat…</p>}>
      <Kit />
    </Suspense>
  );
}

async function Kit() {
  if (!(await hasAccess())) redirect(`${WEDDING_KIT.href}/masuk`);

  return (
    <>
      <PageHero eyebrow="Checklist persiapan nikah" title={<>Wedding <em>Kit</em></>} text="Tinggal centang, kelihatan apa yang belum." />
      <div className="bg-ink pb-10 text-center">
        <p className="mb-3 px-5 text-xs text-lav/60">Centangmu tersimpan di HP atau browser ini.</p>
        <WeddingKitLogout />
      </div>

      <section id="checklist" className="on-light scroll-mt-16 bg-[#faf6fc] py-16">
        <Container narrow>
          <SectionHead light eyebrow="Dari A sampai Z" title={<>Apa yang <em>belum siap?</em></>} />
          <Checklist />
        </Container>
      </section>

      <section id="hitung" className="on-light scroll-mt-16 bg-[#f1e8f5] py-16">
        <Container>
          <SectionHead light eyebrow="Biar nggak boncos" title={<>Hitung <em>tamu & budget</em></>}
            text="Ganti angkanya sesuai rencanamu." />
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <GuestCalc />
            <BudgetPlanner />
          </div>
          <p className="mt-6 text-center text-sm text-muted">
            Mau cek harga layanan satu per satu? <Link href="/kalkulator" className="font-semibold text-violet">Buka Kalkulator Wedding →</Link>
          </p>
        </Container>
      </section>

      <section className="bg-ink py-16">
        <Container narrow>
          <SectionHead eyebrow="Biar nggak mepet" title={<>Kapan <em>mulai apa?</em></>} />
          <ol className="grid gap-3">
            {TIMELINE.map((t) => (
              <li key={t.when} className="rounded-2xl border border-gold/25 p-5 sm:flex sm:gap-5">
                <p className="shrink-0 font-serif text-2xl text-gold sm:w-40">{t.when}</p>
                <p className="leading-relaxed text-lav/85">{t.what}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="on-light bg-[#faf6fc] py-16">
        <Container narrow>
          <SectionHead light eyebrow="Ilmunya dulu" title={<>Referensi <em>belajar</em></>} />
          <ul className="grid gap-3">
            {REFERENCES.map((r) => (
              <li key={r.title} className="rounded-2xl border border-deep/10 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-[.2em] text-violet">{r.type}</p>
                <p className="mt-1 font-serif text-2xl font-semibold text-deep">{r.title}</p>
                <p className="text-muted">{r.note}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center">
            <Link href="/sakinah-hive" className="font-semibold text-violet">Gabung kelas pranikah di Sakinah Hive →</Link>
          </p>
        </Container>
      </section>

      <section className="star-pattern bg-night py-16 text-center">
        <Container narrow>
          <h2 className="text-4xl sm:text-5xl">Mau ditemani <em>sampai hari H?</em></h2>
          <p className="mx-auto mb-8 mt-4 max-w-md text-lav/80">Vendor dan acaranya bisa kami bantu urus, kamu fokus menyiapkan diri.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button href={consult} external size="lg">Konsultasi via WhatsApp</Button>
            <Button href="/paket" variant="ghost" size="lg">Lihat Paket Wedding</Button>
          </div>
        </Container>
      </section>
    </>
  );
}
