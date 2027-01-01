import type { Metadata } from "next";
import Link from "next/link";
import { waText } from "@/components/Program";
import { PageHero } from "@/components/sections";
import { Button, Container, SectionHead } from "@/components/ui";

const description = "Komunitas pendamping dari Alifatimah: kelas pranikah, ta’aruf, khitbah, pernikahan, hingga pasca nikah dan parenting.";

export const metadata: Metadata = {
  title: "Sakinah Hive",
  description,
  openGraph: { title: "Sakinah Hive", description },
};

const join = (program: string) => waText(`Assalamu’alaikum Alifatimah, saya ingin bergabung dengan Sakinah Hive (${program}). Mohon info selengkapnya.`);

/** Urutan program dari hulu ke hilir. Jadwal dan biaya disampaikan admin lewat WhatsApp. */
const PHASES = [
  {
    phase: "Pra Nikah",
    programs: [
      { title: "Kelas & Kuliah Pranikah", who: "Untuk yang belum menikah", text: "Belajar bekal pernikahan: niat dan fikih nikah, hak dan kewajiban suami istri, komunikasi, serta mengelola keuangan keluarga.", cta: "Daftar Kelas" },
      { title: "Sesi Ta’aruf", who: "Untuk yang belum punya calon", text: "Berkenalan dengan cara yang terjaga dan terarah, didampingi pembimbing agar tetap sesuai adab Islam.", cta: "Ikut Ta’aruf" },
      { title: "Pendampingan Khitbah", who: "Untuk yang sudah mantap", text: "Didampingi menuju lamaran: mempertemukan dua keluarga dan menyiapkan langkah ke akad.", cta: "Konsultasi Khitbah" },
    ],
  },
  {
    phase: "Menikah",
    programs: [
      { title: "Menikah bersama Alifatimah", who: "Akad dan resepsi", text: "Akad yang khidmat dan resepsi intimate, dikoordinasikan oleh tim Alifatimah Islamic Wedding Organizer.", href: "/paket", cta: "Lihat Paket Wedding" },
    ],
  },
  {
    phase: "Pasca Nikah",
    programs: [
      { title: "Kelas Pasca Nikah", who: "Untuk pasangan suami istri", text: "Merawat sakinah setelah akad: adaptasi, komunikasi, menyelesaikan konflik, dan mengatur rumah tangga.", cta: "Daftar Kelas" },
      { title: "Program Parenting", who: "Untuk calon orang tua dan orang tua", text: "Bekal mengasuh dan mendidik anak dengan nilai Islam, sejak persiapan kehamilan.", cta: "Ikut Parenting" },
    ],
  },
];

export default function SakinahHivePage() {
  let step = 0;
  return (
    <>
      <PageHero eyebrow="Program pendukung Alifatimah" title={<>Sakinah <em>Hive</em></>}
        text="Komunitas untuk belajar dan bertumbuh menuju keluarga sakinah, didampingi dari sebelum menikah hingga menjadi orang tua." />

      <section className="on-light bg-[#faf6fc] py-20">
        <Container narrow>
          <SectionHead light eyebrow="Dari hulu ke hilir" title={<>Satu perjalanan, <em>didampingi</em></>}
            text="Mulai dari tahap yang sesuai dengan kondisimu sekarang." />
          {PHASES.map(({ phase, programs }) => (
            <div key={phase} className="mt-10">
              <h3 className="mb-4 text-center text-3xl text-deep">{phase}</h3>
              <ol className="grid gap-4">
                {programs.map((p) => (
                  <li key={p.title} className="flex gap-5 rounded-3xl border border-deep/10 bg-white p-6 shadow-sm">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-deep font-serif text-2xl text-gold">{++step}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-[.2em] text-violet">{p.who}</p>
                      <h4 className="mt-2 font-serif text-3xl font-semibold text-deep">{p.title}</h4>
                      <p className="mt-2 leading-relaxed text-muted">{p.text}</p>
                      {"href" in p ? (
                        <Link href={p.href} className="mt-3 inline-block text-sm font-semibold text-violet">{p.cta} →</Link>
                      ) : (
                        <a href={join(p.title)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-violet">{p.cta} →</a>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </Container>
      </section>

      <section className="star-pattern bg-night py-20 text-center">
        <Container narrow>
          <h2 className="text-4xl sm:text-5xl">Gabung <em>Sakinah Hive</em></h2>
          <p className="mx-auto mb-8 mt-4 max-w-md text-lav/80">Ceritakan tahapmu sekarang. Tim kami bantu arahkan ke program yang pas.</p>
          <Button href={join("komunitas")} external size="lg">Gabung lewat WhatsApp</Button>
        </Container>
      </section>
    </>
  );
}
