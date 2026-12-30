import type { Metadata } from "next";
import { PageHero } from "@/components/sections";
import { Button, Container } from "@/components/ui";
import { AFFILIATE, PRICING, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "5 Program Solusi",
  description: "Mudahnya Nikah Muda dan Kaya Berkah: Tunai, Tabungan Nikah, Affiliate, Nikah Dulu Bayar Kemudian, dan Sedekah Nikah dari Alifatimah.",
};

const wa = (text: string) => `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
const interest = (name: string) => wa(`Halo Alifatimah, saya tertarik dengan program ${name}. Mohon dikabari informasinya.`);

/** Ubah `ready` menjadi true hanya bila program sudah benar-benar bisa dipakai. */
const PROGRAMS = [
  {
    title: "Tunai", when: "Dananya sudah siap", ready: true,
    text: "Pilih paket pernikahan Islami, bayar, lalu fokus mempersiapkan hari bahagiamu.",
    links: [{ href: "/paket", label: "Lihat paket" }],
  },
  {
    title: "Tabungan Nikah", when: "Nikahnya masih lama", ready: false,
    text: "Tabungan berjangka untuk menyiapkan biaya nikah sedikit demi sedikit, direncanakan bekerja sama dengan bank syariah.",
    links: [{ href: interest("Tabungan Nikah"), label: "Kabari saya", external: true }],
  },
  {
    title: "Affiliate (Mitra Syiar)", when: "Ingin dana nikah lebih cepat terkumpul", ready: true,
    text: `Rekomendasikan Alifatimah dan dapatkan komisi ${AFFILIATE.commission} per closing ${AFFILIATE.packageLabel}. Komisinya bisa kamu pakai untuk menambah dana nikah.`,
    links: [{ href: "/affiliate", label: "Daftar affiliate" }],
  },
  {
    title: "Nikah Dulu Bayar Kemudian", when: "Ingin menikah dulu, melunasi bertahap", ready: true,
    text: `Untuk paket Intimate Wedding ${PRICING.short}: bayar minimal 80% sebelum acara, sisa maksimal 20% dicicil ke Alifatimah paling lama 6 bulan setelah acara, sesuai perjanjian tertulis. Untuk paket di atasnya, pembiayaan lewat bank syariah dengan jaminan (segera hadir).`,
    links: [{ href: wa("Halo Alifatimah, saya ingin mengajukan Nikah Dulu Bayar Kemudian untuk paket Intimate Wedding."), label: "Ajukan lewat WhatsApp", external: true }],
  },
  {
    title: "Sedekah Nikah", when: "Untuk penghafal Al-Qur’an dan aktivis dakwah", ready: false,
    text: "Bantuan biaya nikah lewat kajian pranikah, direncanakan bersama lembaga zakat, program CSR, dan para donatur. Penerima ditentukan lewat seleksi dan sesuai dana yang tersedia.",
    links: [
      { href: interest("Sedekah Nikah (sebagai calon penerima)"), label: "Saya calon penerima", external: true },
      { href: wa("Halo Alifatimah, saya ingin mendukung program Sedekah Nikah. Mohon informasinya."), label: "Saya ingin mendukung", external: true },
    ],
  },
];

export default function ProgramPage() {
  return (
    <>
      <PageHero eyebrow="5 Program Solusi" title={<>Mudahnya Nikah Muda dan <em>Kaya Berkah</em></>}
        text="Setiap pasangan punya kondisi berbeda. Pilih jalan yang paling sesuai denganmu." />

      <section className="on-light bg-[#faf6fc] py-20">
        <Container narrow>
          <ol className="grid gap-6">
            {PROGRAMS.map((p, i) => (
              <li key={p.title} className="rounded-3xl border border-deep/10 bg-white p-7 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-deep font-serif text-2xl text-gold">{i + 1}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${p.ready ? "bg-gold text-ink" : "border border-deep/20 text-muted"}`}>
                    {p.ready ? "Tersedia" : "Segera hadir"}
                  </span>
                </div>
                <p className="text-xs font-semibold uppercase tracking-[.2em] text-violet">{p.when}</p>
                <h2 className="mt-1 text-3xl text-deep">{p.title}</h2>
                <p className="mt-3 leading-relaxed text-muted">{p.text}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {p.links.map((l) => (
                    <Button key={l.label} href={l.href} external={"external" in l} variant={p.ready ? "gold" : "ghostDark"}>{l.label}</Button>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>
    </>
  );
}
