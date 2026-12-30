import Image from "next/image";
import { Check, Heart, ArrowRight, MessageCircle, Moon } from "lucide-react";
import Accordion from "./Accordion";
import Reveal from "./Reveal";
import { Button, Container, SectionHead, ICONS } from "./ui";
import {
  FACILITIES, FAQS, PRICING, SHOWCASE_BENEFITS, SITE, WHY, waLink,
} from "@/lib/site";

const MARQUEE = [
  SITE.tagline, ...(PRICING.show && PRICING.verified ? [`Intimate Wedding mulai ${PRICING.short}`] : []), "Paket untuk 100 pax",
  "Venue pilihan", "Wedding Showcase terbatas untuk 5 pasangan", "Busana syar’i & MUA muslimah",
];

export function Marquee() {
  const row = (hidden?: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden}>
      {MARQUEE.map((m) => (
        <li key={m} className="px-6 font-serif text-lg italic text-ink after:ml-12 after:content-['✦']">{m}</li>
      ))}
    </ul>
  );
  return (
    <div className="overflow-hidden bg-gold py-3" aria-label="Sorotan Alifatimah">
      <div className="marquee-track flex w-max" style={{ animation: "marquee 40s linear infinite" }}>
        {row()}{row(true)}
      </div>
    </div>
  );
}

export function Why() {
  return (
    <section className="on-light bg-[#faf6fc] py-20 sm:py-28">
      <Container>
        <Reveal>
          <SectionHead light eyebrow="Kenapa Alifatimah"
            title={<>Bukan Sekadar Wedding, Ini Awal Perjalanan Menuju <em>Sakinah.</em></>} />
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map((w, i) => {
            const Icon = ICONS[w.icon];
            return (
              <Reveal key={w.title} delay={(i % 3) * 0.08}>
                <article className="h-full rounded-3xl border border-deep/10 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-deep/10">
                  <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-deep text-gold"><Icon className="h-6 w-6" /></span>
                  <h3 className="mb-2 text-2xl text-deep">{w.title}</h3>
                  <p className="leading-relaxed text-muted">{w.text}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export function PackageDetail({ cta = true }: { cta?: boolean }) {
  return (
    <section className="star-pattern bg-gradient-to-b from-ink via-night to-ink py-20 sm:py-28">
      <Container narrow>
        <Reveal>
          <SectionHead eyebrow="Detail Paket" title={<>Intimate Wedding Package — <em>{PRICING.headline}</em></>}
            text="Semua yang kamu butuhkan untuk merayakan hari bahagia dalam satu paket praktis." />
        </Reveal>
        <Reveal>
          <div className="mb-10 grid grid-cols-2 divide-x divide-gold/30 rounded-3xl border border-gold/40 bg-white/[.04] py-6 text-center">
            <div><small className="text-xs uppercase tracking-[.2em] text-lav/60">Harga paket</small><strong className="gold-text block font-serif text-3xl sm:text-4xl">{SITE.price}</strong></div>
            <div><small className="text-xs uppercase tracking-[.2em] text-lav/60">Kapasitas</small><strong className="block font-serif text-3xl sm:text-4xl">{SITE.pax} Pax</strong></div>
          </div>
          {!PRICING.verified && <p className="-mt-6 mb-10 text-center text-xs text-lav/60">{PRICING.note}</p>}
        </Reveal>
        <Reveal>
          <Accordion
            items={FACILITIES.map((f) => ({
              key: f.letter,
              label: (
                <span className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-gold font-serif text-lg text-ink">{f.letter}</span>
                  {f.title}
                </span>
              ),
              sub: `${f.items.length} item`,
              body: (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {f.items.map((it) => (
                    <li key={it} className="flex items-start gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-gold" />{it}</li>
                  ))}
                </ul>
              ),
            }))}
          />
        </Reveal>
        {cta && (
          <div className="mt-10 text-center">
            <Button href={waLink("package")} external size="lg"><MessageCircle className="h-5 w-5" /> Konsultasikan Paket Ini</Button>
          </div>
        )}
      </Container>
    </section>
  );
}

export function ShowcaseSection({ withVideo = true, asH1 = false }: { withVideo?: boolean; asH1?: boolean }) {
  return (
    <section className="star-pattern bg-gradient-to-br from-deep via-plum to-night py-20 sm:py-28">
      <Container>
        <Reveal>
          <SectionHead as={asH1 ? "h1" : "h2"} eyebrow="Alifatimah Wedding Showcase"
            title={<>Jangan Hanya Membayangkan Pernikahan Impianmu. <em>Datang dan Rasakan Langsung!</em></>}
            text="Kami mengundang calon pengantin untuk mengenal lebih dekat konsep intimate wedding Alifatimah, melihat inspirasi dekorasi, mengenal fasilitas venue, dan berkonsultasi langsung dengan tim wedding organizer kami." />
        </Reveal>

        {withVideo && (
          <Reveal>
            <video className="mx-auto mb-14 aspect-video w-full max-w-3xl rounded-3xl border border-gold/40 bg-black object-cover shadow-2xl"
              controls preload="none" playsInline poster="/images/hero-poster.jpg">
              <source src="/videos/showcase.mp4" type="video/mp4" />
            </video>
          </Reveal>
        )}

        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Reveal>
            <ul className="grid gap-4">
              {SHOWCASE_BENEFITS.map((b, i) => (
                <li key={b} className="flex items-center gap-4 rounded-2xl border border-gold/25 bg-white/[.05] p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold font-serif text-xl text-ink">{i + 1}</span>
                  <b className="font-semibold">{b}</b>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-3xl bg-white p-6 text-center text-deep shadow-2xl sm:p-8">
              <Image src="/images/kang-ali-poster.jpg" alt="Kang Ali dan Teh Fatimah, Wedding Showcase Alifatimah"
                width={720} height={720} className="mx-auto mb-6 w-full max-w-xs rounded-2xl" />
              <span className="text-xs font-semibold uppercase tracking-[.2em] text-violet">Limited Seats — Only {SITE.showcaseSeats} Couples</span>
              <div className="my-4 flex justify-center gap-2" role="img" aria-label={`Kapasitas maksimal ${SITE.showcaseSeats} pasangan`}>
                {Array.from({ length: SITE.showcaseSeats }).map((_, i) => (
                  <Heart key={i} className="h-7 w-7 fill-violet text-violet" />
                ))}
              </div>
              <p className="mb-5 text-sm text-muted">Kapasitas maksimal <b>{SITE.showcaseSeats} pasangan</b></p>
              <Button href={SITE.formUrl} external size="lg" block>Daftar Wedding Showcase Sekarang <ArrowRight className="h-4 w-4" /></Button>
              <p className="mt-4 text-sm text-muted">Tempat terbatas hanya untuk {SITE.showcaseSeats} pasangan. Isi formulir konfirmasi kehadiran untuk mengamankan kesempatan mengikuti Wedding Showcase Alifatimah.</p>
              <a href={waLink("formHelp")} target="_blank" rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-violet hover:underline">
                <MessageCircle className="h-4 w-4" /> Kendala mengisi formulir? Chat WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

export function KalkulatorSection() {
  return (
    <section className="star-pattern bg-ink py-20 text-center sm:py-24">
      <Container narrow>
        <Reveal>
          <SectionHead eyebrow="Kalkulator Wedding" title={<>Hitung Budget <em>Intimate Wedding</em> Anda</>}
            text="Pilih jumlah tamu dan vendor yang kamu suka, estimasi biayanya langsung terlihat." />
          <Button href="/kalkulator" size="lg">Buka Kalkulator Wedding <ArrowRight className="h-4 w-4" /></Button>
        </Reveal>
      </Container>
    </section>
  );
}

export function FaqSection() {
  return (
    <section className="on-light bg-[#faf6fc] py-20 sm:py-28">
      <Container narrow>
        <Reveal><SectionHead light eyebrow="FAQ" title={<>Pertanyaan yang Sering <em>Ditanyakan</em></>} /></Reveal>
        <Reveal>
          <Accordion tone="light" defaultOpen={null}
            items={FAQS.map((f) => ({ key: f.q, label: f.q, body: <p className="leading-relaxed">{f.a}</p> }))} />
        </Reveal>
      </Container>
    </section>
  );
}

export function Closing() {
  return (
    <section className="star-pattern bg-gradient-to-t from-deep via-night to-ink py-20 text-center sm:py-28">
      <Container narrow>
        <Reveal>
          <Moon className="mx-auto mb-6 h-8 w-8 text-gold" />
          <h2 className="text-4xl sm:text-5xl">Setiap Pernikahan Punya Ceritanya. Mari Mulai Ceritamu Bersama <em>Alifatimah.</em></h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-lav/80">Jangan tunda rencana baikmu. Wujudkan pernikahan impian yang lebih mudah, praktis, dan penuh keberkahan.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button href={SITE.formUrl} external size="lg">Daftar Wedding Showcase <ArrowRight className="h-4 w-4" /></Button>
            <Button href={waLink("general")} external variant="ghost" size="lg"><MessageCircle className="h-5 w-5" /> Konsultasi via WhatsApp</Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: React.ReactNode; text?: string }) {
  return (
    <section className="star-pattern bg-gradient-to-b from-night to-ink py-16 text-center sm:py-24">
      <Container narrow>
        <span className="mb-4 inline-block text-xs font-semibold uppercase tracking-[.2em] text-gold">{eyebrow}</span>
        <h1 className="text-5xl sm:text-6xl">{title}</h1>
        {text && <p className="mx-auto mt-6 max-w-2xl text-lg text-lav/80">{text}</p>}
      </Container>
    </section>
  );
}
