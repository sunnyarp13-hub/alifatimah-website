import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { waText } from "@/components/Program";
import { Button, Check, Container, SectionHead } from "@/components/ui";
import Account from "./Account";
import { DEFAULT_TRIPS, HALAL_TRIP, type Trip } from "@/lib/halal-trip";
import { getTrips } from "@/lib/halal-trip-store";
import { CREDITS } from "@/lib/halal-trip-photos";
import { NoTable } from "@/lib/kalkulator-store";
import { PRICING } from "@/lib/site";
import { StoreOff } from "@/lib/undangan/store";

const description = "Paket honeymoon halal untuk pasangan suami istri ke destinasi romantis di seluruh Indonesia.";
export const metadata: Metadata = {
  title: "Halal Trip: Paket Honeymoon Halal Indonesia",
  description,
  openGraph: { title: HALAL_TRIP.title, description, images: [CREDITS.nusapenida.src] },
};

const WA = waText("Assalamu’alaikum Alifatimah, saya tertarik dengan program Halal Trip. Mohon info paket dan jadwalnya.");
const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
/** Foto Wikimedia dan unggahan sudah berukuran pas; tidak lewat pengoptimal gambar. */
const photoProps = (src: string) => ({ src, unoptimized: true });

const VALUES = [
  ["Makan halal", "Tempat makan di itinerary dipilih yang halal."],
  ["Waktu salat terjaga", "Jadwal jalan disusun mengikuti waktu salat."],
  ["Privat berdua", "Perjalanan hanya untuk kalian, bukan rombongan."],
  ["Bisa disesuaikan", "Ganti tujuan, hotel, atau tanggal saat konsultasi."],
];

function Packages({ trips }: { trips: Trip[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {trips.map((t) => (
        <li key={t.id} className="flex flex-col overflow-hidden rounded-3xl border border-deep/10 bg-white shadow-sm">
          <div className="relative aspect-[4/3]">
            <Image {...photoProps(t.image)} alt={`${t.name}, ${t.area}`} fill sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 90vw" className="object-cover" />
            {t.duration && <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-xs font-semibold text-white">{t.duration}</span>}
          </div>
          <div className="flex grow flex-col p-6">
            <p className="text-xs font-semibold uppercase tracking-[.15em] text-violet">{t.area}</p>
            <h3 className="mt-1 text-3xl text-deep">{t.name}</h3>
            {t.offer && <p className="mt-3 rounded-xl bg-amber-100 px-3 py-2 text-sm font-semibold text-gold-d">🎁 {t.offer}</p>}
            <ul className="mt-4 grid gap-2 text-sm text-muted">
              {t.highlights.split("\n").filter(Boolean).map((x, i) => (
                <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-violet" />{x}</li>
              ))}
            </ul>
            <div className="mt-auto pt-6">
              <p className="text-sm text-muted">Mulai dari</p>
              <p className="font-serif text-4xl font-bold text-deep">{rp(t.price!)}</p>
              <p className="mb-4 text-sm text-muted">per pasangan</p>
              <Button block href={`${HALAL_TRIP.href}/daftar?paket=${encodeURIComponent(t.id)}`}>Booking Sekarang</Button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Destinations({ trips }: { trips: Trip[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {trips.map((t) => (
        <li key={t.id}>
          <Link href={`${HALAL_TRIP.href}/daftar?paket=${encodeURIComponent(t.id)}`}
            className="group relative block aspect-[4/5] overflow-hidden rounded-3xl focus-visible:outline-2 focus-visible:outline-gold">
            <Image {...photoProps(t.image)} alt={`${t.name}, ${t.area}`} fill sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 90vw" className="object-cover transition duration-500 group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 block p-5">
              <small className="block text-xs font-semibold uppercase tracking-[.15em] text-gold">{t.area}</small>
              <b className="block font-serif text-3xl">{t.name}</b>
              <span className="mt-1 block whitespace-pre-line text-sm text-white/80">{t.highlights}</span>
              <span className="mt-3 inline-block rounded-full border border-gold/60 px-4 py-2 text-sm font-semibold text-gold">Daftar &amp; tanya harga</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Lists({ trips }: { trips: Trip[] }) {
  const priced = trips.filter((t) => t.price !== null).sort((a, b) => a.price! - b.price!);
  const others = trips.filter((t) => t.price === null);
  return (
    <>
      <section id="paket" className="on-light scroll-mt-16 bg-[#faf6fc] py-20">
        <Container>
          <SectionHead light eyebrow="Paket Honeymoon" title={<>Mulai dari yang <em>paling hemat</em></>}
            text="Harga per pasangan, belum termasuk tiket pesawat atau kereta ke kota tujuan." />
          {priced.length ? <Packages trips={priced} /> : <p className="text-center text-muted">Paket sedang disiapkan. Tanyakan lewat WhatsApp.</p>}
          {!PRICING.verified && <p className="mt-6 text-center text-sm text-muted">{PRICING.note}</p>}
        </Container>
      </section>
      {others.length > 0 && (
        <section className="bg-ink py-20">
          <Container>
            <SectionHead eyebrow="Destinasi Indonesia" title={<>Mau ke mana <em>berdua</em>?</>} text="Pilih tujuan impian kalian, paketnya kami susunkan." />
            <Destinations trips={others} />
          </Container>
        </section>
      )}
    </>
  );
}

async function LiveLists() {
  await connection();
  let trips: Trip[];
  try { trips = await getTrips(); }
  catch (e) {
    // Belum ada database: isi bawaan. Gangguan lain: jangan tampilkan harga yang mungkin sudah usang.
    if (!(e instanceof StoreOff || e instanceof NoTable)) console.error(e);
    trips = e instanceof StoreOff || e instanceof NoTable ? DEFAULT_TRIPS : [];
  }
  return <Lists trips={trips} />;
}

export default function HalalTripPage() {
  return (
    <>
      <section className="relative -mt-16 overflow-hidden pb-20 pt-36 text-center">
        <Image src={CREDITS.nusapenida.src} alt="" fill preload unoptimized sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/55 to-ink" />
        <Container className="relative">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-gold">Honeymoon setelah akad</p>
          <h1 className="mt-4 text-6xl sm:text-8xl">Halal <em>Trip</em></h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/90">{description}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="#paket" size="lg">Lihat Paket</Button>
            <Button href={WA} external variant="ghost" size="lg">Konsultasi lewat WhatsApp</Button>
          </div>
          <div className="mx-auto mt-6 grid max-w-md gap-3 sm:grid-cols-2">
            <Link href={`${HALAL_TRIP.href}/daftar`} className="grid min-h-16 place-content-center rounded-2xl bg-gradient-to-br from-[#f0cd82] to-gold px-6 font-semibold text-ink">Saya Klien<span className="text-xs font-normal">Daftar &amp; booking</span></Link>
            <Link href={`${HALAL_TRIP.href}/admin`} className="grid min-h-16 place-content-center rounded-2xl border border-gold bg-ink/60 px-6 font-semibold">Saya Admin<span className="text-xs font-normal text-white/70">Masuk dengan kata sandi</span></Link>
          </div>
        </Container>
      </section>

      <section className="bg-ink pb-16">
        <Container>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(([title, body]) => (
              <li key={title} className="rounded-2xl border border-gold/30 p-5">
                <b className="block font-serif text-2xl text-gold">{title}</b>
                <span className="text-sm text-lav/80">{body}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Suspense fallback={<p id="paket" className="bg-ink py-20 text-center text-lav/80">Memuat paket…</p>}>
        <LiveLists />
      </Suspense>

      <section className="bg-ink py-16">
        <Container narrow><Account /></Container>
      </section>

      <section className="star-pattern bg-night py-20 text-center">
        <Container narrow>
          <h2 className="text-4xl sm:text-5xl">Belum ketemu yang <em>pas</em>?</h2>
          <p className="mx-auto mb-8 mt-4 max-w-md text-lav/80">Ceritakan tujuan, tanggal, dan budget kalian. Tim kami bantu susun.</p>
          <Button href={WA} external size="lg">Chat WhatsApp Sekarang</Button>
          <p className="mt-12 text-xs leading-relaxed text-white/40">
            Foto (dipotong), Wikimedia Commons:{" "}
            {Object.values(CREDITS).map((c, i) => (
              <span key={c.page}>{i > 0 && "; "}<a className="underline" href={c.page} target="_blank" rel="noopener noreferrer">{c.place}: {c.artist}</a>, {c.license}</span>
            ))}
          </p>
        </Container>
      </section>
    </>
  );
}
