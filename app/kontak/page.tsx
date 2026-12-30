import type { Metadata } from "next";
import { Globe, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/sections";
import { Button, Container, Instagram } from "@/components/ui";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontak",
  description: "Hubungi Alifatimah Islamic Wedding Organizer via WhatsApp 081111118886 atau Instagram @alifatimah.wo.",
};

export default function KontakPage() {
  const cards = [
    { icon: MessageCircle, label: "WhatsApp", value: SITE.whatsappDisplay, href: waLink("general") },
    { icon: Instagram, label: "Instagram", value: SITE.instagramHandle, href: SITE.instagram },
    ...(SITE.hasDomain ? [{ icon: Globe, label: "Website", value: SITE.domainLabel, href: SITE.url }] : []),
  ];
  return (
    <>
      <PageHero eyebrow="Kontak" title={<>Mari Mulai <em>Konsultasi</em></>}
        text="Tanyakan paket, jadwal, atau daftar Wedding Showcase. Kami senang membantu." />
      <section className="bg-ink pb-24">
        <Container narrow>
          <div className="grid gap-4">
            {cards.map(({ icon: Icon, label, value, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-5 rounded-2xl border border-gold/30 bg-white/[.04] p-5 transition hover:border-gold hover:bg-white/[.07]">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-gold text-ink"><Icon className="h-6 w-6" /></span>
                <span><small className="block text-xs uppercase tracking-[.2em] text-gold">{label}</small><b className="text-lg">{value}</b></span>
              </a>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button href={waLink("showcase")} external size="lg">Daftar Wedding Showcase</Button>
          </div>
        </Container>
      </section>
    </>
  );
}
