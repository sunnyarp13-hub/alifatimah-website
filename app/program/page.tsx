import type { Metadata } from "next";
import Link from "next/link";
import { Status } from "@/components/Program";
import { PageHero } from "@/components/sections";
import { Container } from "@/components/ui";
import { PROGRAMS } from "@/lib/programs";

export const metadata: Metadata = {
  title: "5 Program Solusi",
  description: "Mudahnya Nikah Muda dan Kaya Berkah: Tunai, Tabungan Berjangka, Affiliate, Nikah Dulu Bayar Kemudian, dan Sedekah Nikah.",
};

export default function ProgramPage() {
  return (
    <>
      <PageHero eyebrow="5 Program Solusi" title={<>Mudahnya Nikah Muda dan <em>Kaya Berkah</em></>}
        text="Setiap pasangan punya kondisi berbeda. Pilih jalan yang paling sesuai denganmu." />
      <section className="on-light bg-[#faf6fc] py-20">
        <Container narrow>
          <ol className="grid gap-4">
            {PROGRAMS.map((p, i) => (
              <li key={p.href}>
                <Link href={p.href} className="flex gap-5 rounded-3xl border border-deep/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-deep/10">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-deep font-serif text-2xl text-gold">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center justify-between gap-2 text-muted">
                      <span className="text-xs font-semibold uppercase tracking-[.2em] text-violet">{p.when}</span>
                      <Status ready={p.ready} />
                    </span>
                    <h2 className="mt-2 text-3xl text-deep">{p.title}</h2>
                    <span className="mt-2 block leading-relaxed text-muted">{p.summary}</span>
                    <span className="mt-3 block text-sm font-semibold text-violet">Selengkapnya →</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>
    </>
  );
}
