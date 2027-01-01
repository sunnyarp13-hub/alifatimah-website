import type { Metadata } from "next";
import Image from "next/image";
import Accordion from "@/components/Accordion";
import BookingTanahSuci from "@/components/BookingTanahSuci";
import TanahSuciArches from "@/components/TanahSuciArches";
import { waText } from "@/components/Program";
import { Button, Container, SectionHead } from "@/components/ui";
import { SEDEKAH_ACCOUNT } from "@/lib/programs";
import { PRICING } from "@/lib/site";
import { TANAH_SUCI } from "@/lib/tanah-suci";

const POSTER = "/images/tanah-suci-poster.png";
const description = "Umroh bersama orang tua, akad nikah di Tanah Suci, lalu resepsi di Indonesia.";

export const metadata: Metadata = {
  title: TANAH_SUCI.title,
  description,
  openGraph: { title: TANAH_SUCI.title, description, images: [POSTER] },
};

const WA = waText(`Halo Alifatimah, saya tertarik dengan program ${TANAH_SUCI.title}. Mohon info jadwal, harga, dan syaratnya.`);

/** Rekening PT Alifatimah yang sama dengan halaman Sedekah Nikah. */
const ACCOUNT = SEDEKAH_ACCOUNT;

const REASONS = [
  ["Satu program, satu tim", "Umroh, akad, dan resepsi direncanakan bersama, tidak perlu mengurus satu per satu."],
  ["Orang tua ikut mendampingi", "Paket dihitung untuk calon pengantin beserta empat orang tua."],
  ["Resepsi tetap dirayakan", `Sepulang umroh, rayakan dengan paket Intimate Wedding untuk 100 pax.`],
];

const STEPS = [
  ["Persiapan", "Konsultasi, pengurusan dokumen nikah, paspor, vaksin, dan manasik."],
  ["Umroh & akad", "Berangkat umroh dari Jakarta bersama orang tua. Akad nikah dilaksanakan di Tanah Suci."],
  ["Resepsi", "Pulang ke Indonesia, lalu rayakan bersama keluarga dan sahabat."],
];

const INCLUDED = [
  `Umroh untuk ${TANAH_SUCI.people}, berangkat dari Jakarta`,
  "Pendampingan akad nikah di Tanah Suci",
  `Resepsi Intimate Wedding ${PRICING.short} di Indonesia (100 pax)`,
];

const EXCLUDED = ["Pembuatan paspor", "Vaksin meningitis dan vaksin lain yang diwajibkan", "Manasik", "Akomodasi dan transportasi lokal di Indonesia", "Biaya lain di luar paket"];

const FAQ = [
  ["Akadnya di mana?", "Di Tanah Suci, di lokasi yang diizinkan. Arab Saudi melarang prosesi nikah di Masjidil Haram dan Masjid Nabawi, sehingga tempat akad dipastikan saat konsultasi."],
  ["Apakah akad boleh saat ihram?", "Akad dijadwalkan di luar keadaan ihram."],
  ["Bagaimana pencatatan nikahnya?", "Mengikuti ketentuan pencatatan nikah Indonesia untuk pernikahan di luar negeri. Dokumen yang diperlukan dijelaskan saat konsultasi."],
  ["Kapan berangkat?", "Jadwal mengikuti ketersediaan penerbangan, hotel, serta kesiapan paspor dan visa. Tanyakan jadwal terbaru lewat WhatsApp."],
  ["Apakah harganya sudah pasti?", `Belum. ${TANAH_SUCI.price} adalah harga mulai, mengikuti jadwal, hotel, pilihan kamar, dan kurs. Harga final tertulis saat konsultasi.`],
];

export default function TanahSuciPage() {
  return (
    <>
      <section className="star-pattern overflow-hidden bg-gradient-to-b from-night via-ink to-ink pb-20 pt-12 text-center sm:pt-16">
        <Container>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-gold">Program Spesial Menjelang Ramadan</p>
          <h1 className="mt-4 text-5xl sm:text-7xl">Nikah di <em className="text-gold">Tanah Suci</em></h1>
          <p className="mx-auto mb-12 mt-5 max-w-xl text-lg leading-relaxed text-lav/80">{description}</p>
          <TanahSuciArches />
          <p className="mt-12 text-sm uppercase tracking-[.2em] text-gold">Mulai dari</p>
          <p className="mt-1 font-serif text-5xl text-gold sm:text-6xl">{TANAH_SUCI.price}</p>
          <p className="mt-2 text-lav/80">untuk {TANAH_SUCI.people}</p>
          {!TANAH_SUCI.verified && <p className="mt-2 text-sm text-white/60">{PRICING.note}</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="#booking" size="lg">Daftar / Booking</Button>
            <Button href={WA} external variant="ghost" size="lg">Konsultasi lewat WhatsApp</Button>
          </div>
        </Container>
      </section>

      <section className="on-light bg-[#faf6fc] py-20">
        <Container>
          <SectionHead light eyebrow="Kenapa program ini" title={<>Awali pernikahan dengan <em>ibadah</em></>} />
          <div className="grid gap-6 md:grid-cols-3">
            {REASONS.map(([title, text]) => (
              <article key={title} className="rounded-3xl border border-deep/10 bg-white p-7 shadow-sm">
                <h3 className="mb-2 text-2xl text-deep">{title}</h3>
                <p className="leading-relaxed text-muted">{text}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-ink py-20">
        <Container narrow>
          <SectionHead eyebrow="Alur program" title="Tiga langkah" />
          <ol className="grid gap-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-4 rounded-2xl border border-white/10 p-5">
                <span className="font-serif text-2xl text-gold">{i + 1}</span>
                <span><b className="block">{title}</b><span className="text-lav/80">{text}</span></span>
              </li>
            ))}
          </ol>

          <div className="mt-14 grid gap-8 sm:grid-cols-2">
            {([["Termasuk", INCLUDED], ["Belum termasuk", EXCLUDED]] as const).map(([title, items]) => (
              <div key={title}>
                <h2 className="mb-3 text-3xl">{title}</h2>
                <ul className="list-disc space-y-2 pl-5 text-lav/80">{items.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>

          <div id="booking" className="mt-16 scroll-mt-24">
            <h2 className="mb-5 text-center text-4xl">Daftar &amp; cek tanggal umroh</h2>
            <BookingTanahSuci />
          </div>

          {ACCOUNT && (
            <div className="mt-8 rounded-2xl border border-gold/30 bg-white/[.04] p-6 text-center">
              <h2 className="text-3xl">Rekening Pembayaran</h2>
              <p className="mt-3 text-lav/80">{ACCOUNT.bank}</p>
              <p className="mt-1 select-all font-serif text-4xl">{ACCOUNT.number}</p>
              <p className="mt-1 text-lav/80">a.n. {ACCOUNT.holder}</p>
              <p className="mt-4 text-sm text-white/60">Transfer hanya setelah tanggal, travel, dan harga final dikonfirmasi tertulis oleh admin. Kirim bukti transfer lewat WhatsApp.</p>
            </div>
          )}

          <h2 className="mb-5 mt-16 text-center text-4xl">Poster untuk dibagikan</h2>
          <Image src={POSTER} width={1080} height={1350} sizes="(min-width: 768px) 28rem, 90vw"
            alt={`Poster ${TANAH_SUCI.title}, mulai ${TANAH_SUCI.price} untuk 6 orang`}
            className="mx-auto w-full max-w-md rounded-3xl border border-gold/30" />

          <h2 className="mb-5 mt-16 text-center text-4xl">Pertanyaan yang sering ditanyakan</h2>
          <Accordion items={FAQ.map(([q, a]) => ({ key: q, label: q, body: a }))} />

          <div className="mt-14 text-center">
            <p className="mb-5 text-lg text-lav/80">Ajak calon pasangan dan orang tua, lalu konsultasikan bersama kami.</p>
            <Button href={WA} external size="lg">Konsultasi lewat WhatsApp</Button>
          </div>
          <p className="mt-10 text-center text-xs text-white/40">
            Foto Ka’bah:{" "}
            <a className="underline" href="https://commons.wikimedia.org/wiki/File:The_Kaaba_during_Hajj_-_edited.jpg" target="_blank" rel="noopener noreferrer">Adli Wahid</a>,{" "}
            <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> (dipotong).
            Foto Kubah Hijau: TheHadiRahim, CC0. Sumber: Wikimedia Commons.
          </p>
        </Container>
      </section>
    </>
  );
}
