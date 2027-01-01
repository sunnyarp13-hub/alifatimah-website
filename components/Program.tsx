import Link from "next/link";
import type { ReactNode } from "react";
import { PageHero } from "@/components/sections";
import { Container } from "@/components/ui";
import type { Program } from "@/lib/programs";
import { SITE } from "@/lib/site";

export const waText = (text: string) => `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;

export function Status({ ready }: { ready: boolean }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ready ? "bg-gold text-ink" : "border border-current opacity-70"}`}>
      {ready ? "Tersedia" : "Segera hadir"}
    </span>
  );
}

/** Kerangka halaman satu program: judul, status, penjelasan, dan jalan kembali. */
export function ProgramPageShell({ program, children }: { program: Program; children: ReactNode }) {
  return (
    <>
      <PageHero eyebrow="5 Program Solusi" title={program.title} text={program.summary} />
      <section className="bg-ink pb-24">
        <Container narrow>
          <div className="mb-10 flex justify-center"><Status ready={program.ready} /></div>
          {children}
          <p className="mt-12 text-center">
            <Link href="/program" className="text-sm text-gold hover:underline">← Lihat 5 Program Solusi</Link>
          </p>
        </Container>
      </section>
    </>
  );
}
