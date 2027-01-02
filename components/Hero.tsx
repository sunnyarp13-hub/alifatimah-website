import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { ArrowRight, MessageCircle, Moon, Star } from "lucide-react";
import { Button, Container } from "./ui";
import { FadeUp, KenBurns } from "./HeroMotion";
import { PRICING, SITE, waLink } from "@/lib/site";

/**
 * FOTO HERO: letakkan foto wedding sinematik beresolusi tinggi di
 * public/images/hero-wedding.jpg (disarankan min. 2400 px lebar, rasio 16:9 atau lebih lebar,
 * subjek di sisi kanan agar teks di kiri tetap terbaca).
 * Jika file belum ada, hero memakai ilustrasi dan poster bawaan.
 */
const PHOTO = "/images/hero-wedding.jpg";
const hasPhoto = fs.existsSync(path.join(process.cwd(), "public", PHOTO));

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-ink">
      {/* Lapisan latar */}
      <div className="absolute inset-0 -z-10">
        {hasPhoto ? (
          <KenBurns>
            <Image src={PHOTO} alt="" fill priority sizes="100vw" className="object-cover object-[70%_center]" />
          </KenBurns>
        ) : (
          <>
            <div className="star-pattern absolute inset-0 bg-gradient-to-br from-night via-deep to-ink" />
            <KenBurns>
              <Image src="/images/hero-couple.svg" alt="" fill priority sizes="100vw"
                className="object-cover object-[80%_center] opacity-40 [mask-image:linear-gradient(to_right,transparent_10%,#000_70%)]" />
            </KenBurns>
          </>
        )}
        {/* Overlay agar teks selalu terbaca, kiri ke kanan di desktop dan atas ke bawah di HP */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/70 to-ink lg:bg-gradient-to-r lg:from-ink lg:via-ink/80 lg:to-ink/10" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
        <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-violet/25 blur-[120px]" />
      </div>

      <Container className="grid min-h-[calc(100svh-4rem)] items-center gap-12 py-16 lg:grid-cols-[1.15fr_.85fr] lg:py-24">
        <div>
          <FadeUp>
            <span className="mb-7 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-ink/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[.18em] text-gold backdrop-blur">
              <Moon className="h-3.5 w-3.5" /> Islamic Wedding Organizer
            </span>
          </FadeUp>

          <FadeUp delay={0.1}>
            <h1 className="text-[2.9rem] leading-[1.04] sm:text-6xl lg:text-7xl xl:text-[5.2rem]">
              Pernikahan Islami yang <em>Elegan</em>, Sederhana, dan Penuh Berkah.
            </h1>
          </FadeUp>

          <FadeUp delay={0.2}>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-lav/90">
              Akad yang khidmat, resepsi intimate yang berkelas, dan semua dikoordinasikan oleh tim kami agar kamu fokus pada hari bahagia{PRICING.show ? ` — paket mulai ${PRICING.approx}` : ""}.
            </p>
          </FadeUp>

          <FadeUp delay={0.3}>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button href="/paket" size="lg">Lihat Paket Wedding <ArrowRight className="h-4 w-4" /></Button>
              <Button href={waLink("general")} external variant="ghost" size="lg">
                <MessageCircle className="h-5 w-5" /> Konsultasi via WhatsApp
              </Button>
              <Button href="/wedding-kit" variant="ghost" size="lg">Wedding Kit</Button>
              <Button href="/undangan" variant="ghost" size="lg">Buat Undangan Digital</Button>
            </div>
          </FadeUp>

          <FadeUp delay={0.4}>
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-gold/25 pt-6">
              <p className="font-serif text-2xl italic text-gold sm:text-3xl">“{SITE.tagline}”</p>
              {PRICING.show && (
                <div className="border-l border-gold/30 pl-8">
                  <span className="block text-[11px] uppercase tracking-[.2em] text-lav/60">Intimate wedding mulai</span>
                  <span className="gold-text font-serif text-2xl font-semibold">{PRICING.amount}</span>
                  <span className="ml-2 text-sm text-lav/70">· {SITE.pax} pax</span>
                  {!PRICING.verified && <span className="mt-1 block max-w-[16rem] text-[11px] leading-snug text-lav/50">{PRICING.note}</span>}
                </div>
              )}
            </div>
          </FadeUp>
        </div>

        {/* Poster hanya ditampilkan bila belum ada foto sinematik */}
        {!hasPhoto && (
          <FadeUp delay={0.3} className="relative mx-auto w-full max-w-sm pb-4 lg:max-w-md">
            <div className="overflow-hidden rounded-t-[8.5rem] rounded-b-3xl border border-gold/50 p-2 shadow-[0_30px_80px_-20px_rgba(138,31,181,.55)]">
              <Image src="/images/hero-poster.jpg" alt="Kang Ali dan Teh Fatimah, Intimate Wedding Alifatimah"
                width={900} height={900} priority className="aspect-square w-full rounded-t-[8rem] rounded-b-2xl object-cover" />
            </div>
            <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-2 text-sm font-semibold text-ink shadow-xl">
              <Star className="h-4 w-4" /> Intimate Wedding • {SITE.pax} pax
            </div>
          </FadeUp>
        )}
      </Container>

      <Container className="border-t border-gold/20 py-6">
        <p className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center text-sm text-lav/70">
          <span className="text-xs uppercase tracking-[.2em]">Berkolaborasi dengan</span>
          <b className="font-serif text-lg font-semibold text-white">Alifatimah</b>
          {SITE.partners.map((p) => (
            <span key={p} className="font-serif text-lg font-semibold text-white before:mr-6 before:text-gold before:content-['✦']">{p}</span>
          ))}
        </p>
      </Container>
    </section>
  );
}
