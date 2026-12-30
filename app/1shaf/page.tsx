import type { Metadata } from "next";
import { PageHero } from "@/components/sections";
import { Button, Container, Heart, MessageCircle, SectionHead } from "@/components/ui";
import { waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Satu Shaf",
  description: "Satu Shaf, biro jodoh Islami dari Alifatimah. Segera hadir.",
};

const VALUES = [
  { title: "Niat menikah", text: "Untuk yang serius mencari pasangan hidup, bukan sekadar berkenalan." },
  { title: "Terjaga adabnya", text: "Proses perkenalan diarahkan agar tetap sesuai nilai syar’i." },
  { title: "Sampai ke pelaminan", text: "Satu keluarga dengan Alifatimah Islamic Wedding Organizer." },
];

export default function SatuShafPage() {
  return (
    <>
      <PageHero eyebrow="Segera Hadir" title={<>Satu <em>Shaf</em></>}
        text="Biro jodoh Islami dari Alifatimah, untuk menemukan pasangan yang searah dalam ibadah." />
      <section className="bg-ink py-16">
        <Container>
          <SectionHead eyebrow="Yang Kami Jaga" title={<>Ikhtiar jodoh dengan <em>cara yang baik</em></>} />
          <ul className="grid gap-5 md:grid-cols-3">
            {VALUES.map((v) => (
              <li key={v.title} className="rounded-3xl border border-gold/30 bg-night p-7">
                <Heart className="mb-4 h-6 w-6 text-gold" />
                <h3 className="text-2xl">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-lav/80">{v.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-12 text-center">
            <p className="mb-5 text-lav/80">Pendaftaran belum dibuka. Ingin dikabari saat sudah siap?</p>
            <Button href={waLink("shaf")} external size="lg">
              <MessageCircle className="h-5 w-5" /> Kabari Saya via WhatsApp
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
