import type { Metadata } from "next";
import Image from "next/image";
import { PageHero, Why, Closing } from "@/components/sections";
import { Container } from "@/components/ui";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Alifatimah Islamic Wedding Organizer: intimate wedding Islami yang praktis, transparan, dan penuh keberkahan.",
};

export default function TentangPage() {
  return (
    <>
      <PageHero eyebrow="Tentang Kami" title={<>Mudahnya Nikah Muda dan <em>Kaya Berkah</em></>} />
      <section className="bg-ink py-16">
        <Container className="grid items-center gap-10 md:grid-cols-[.8fr_1.2fr]">
          <Image src="/images/logo.jpg" alt="Logo Alifatimah Islamic Wedding Organizer" width={400} height={400}
            className="mx-auto w-full max-w-xs rounded-3xl border border-gold/40" />
          <div className="space-y-5 text-lg leading-relaxed text-lav/85">
            <p>
              Alifatimah adalah Islamic Wedding Organizer yang hadir agar pernikahan terasa lebih mudah, praktis, dan penuh keberkahan.
              Kami merangkum venue, katering, dekorasi, busana, fotografi, dan MC dalam satu paket intimate wedding yang rapi.
            </p>
            <p>
              Setiap acara kami rancang dengan menjaga nilai syar’i, dari busana hingga alur akad dan resepsi, serta dikoordinasikan
              langsung oleh tim kami bersama mitra {SITE.partners.join(" dan ")}.
            </p>
          </div>
        </Container>
      </section>
      <Why />
      <Closing />
    </>
  );
}
