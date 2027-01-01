import Image from "next/image";
import { waText } from "@/components/Program";
import { Check, Container, SectionHead } from "@/components/ui";
import { CATEGORIES, type Package } from "@/lib/paket";
import { PRICING } from "@/lib/site";

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");

function Card({ p, category }: { p: Package; category: string }) {
  return (
    <li className="flex flex-col rounded-3xl border border-deep/10 bg-white p-6 shadow-sm">
      <h3 className="text-2xl text-deep">{p.name}</h3>
      <dl className="mt-3 grid gap-2">
        {p.tiers.map((t, i) => (
          <div key={i} className="flex items-baseline justify-between gap-3 border-b border-deep/10 pb-2">
            <dt className="text-sm text-muted">{t.label}</dt>
            <dd className="font-serif text-2xl font-bold text-deep">{rp(t.price)}</dd>
          </div>
        ))}
      </dl>
      {!p.tiers.length && <p className="mt-3 text-sm text-muted">Harga: tanyakan ke admin.</p>}
      {p.note && <p className="mt-3 rounded-xl bg-amber-100 px-3 py-2 text-sm text-gold-d">{p.note}</p>}
      {p.facilities && (
        <details className="mt-3">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-violet">Lihat fasilitas</summary>
          <ul className="mt-2 grid gap-2 text-sm text-muted">
            {p.facilities.split("\n").filter(Boolean).map((x, i) => (
              <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-violet" />{x}</li>
            ))}
          </ul>
        </details>
      )}
      <a href={waText(`Halo Alifatimah, saya tertarik dengan ${category}: ${p.name}. Mohon info ketersediaan dan detailnya.`)}
        target="_blank" rel="noopener noreferrer" className="mt-auto block pt-4 text-sm font-semibold text-violet">Tanya paket ini →</a>
    </li>
  );
}

export default function PaketKatalog({ packages }: { packages: Package[] }) {
  const groups = CATEGORIES.map((c) => ({ ...c, items: packages.filter((p) => p.show && p.category === c.id) })).filter((g) => g.items.length);
  if (!groups.length) return null;
  return (
    <section id="semua-paket" className="on-light scroll-mt-16 bg-[#faf6fc] py-20">
      <Container>
        <SectionHead light eyebrow="Pilihan lainnya" title={<>Semua <em>paket wedding</em></>}
          text="Selain paket intimate utama, pilih sesuai jumlah tamu, tempat, dan budget." />
        <nav aria-label="Jenis paket" className="mb-12 flex flex-wrap justify-center gap-2">
          {groups.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="rounded-full border border-deep/20 bg-white px-4 py-2.5 text-sm font-semibold text-deep hover:bg-deep hover:text-white">{g.title}</a>
          ))}
        </nav>
        {groups.map((g) => (
          <div key={g.id} id={g.id} className="mb-16 scroll-mt-24 last:mb-0">
            <h2 className="text-center text-4xl text-deep">{g.title}</h2>
            <p className="mb-6 mt-2 text-center text-muted">{g.text}</p>
            {g.photo && (
              <Image {...g.photo} alt={`Foto paket ${g.title}`} sizes="(max-width: 768px) 100vw, 640px" className="mx-auto mb-8 h-auto max-h-80 w-auto max-w-full rounded-3xl" />
            )}
            <ul className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((p) => <Card key={p.id} p={p} category={g.title} />)}
            </ul>
          </div>
        ))}
        {!PRICING.verified && <p className="mt-10 text-center text-sm text-muted">{PRICING.note}</p>}
      </Container>
    </section>
  );
}
