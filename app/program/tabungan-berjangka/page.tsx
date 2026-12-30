import type { Metadata } from "next";
import { ProgramPageShell, waText } from "@/components/Program";
import { Button } from "@/components/ui";
import { PROGRAMS } from "@/lib/programs";

const program = PROGRAMS[1];
export const metadata: Metadata = { title: program.title, description: program.summary };

const STEPS = [
  "Kamu membuka rekening khusus Tabungan Nikah atas namamu sendiri di BSI, dengan akad tabungan nikah (mirip tabungan haji).",
  "Menyetor rutin setiap bulan sesuai perjanjian.",
  "Dana dikunci selama jangka waktu yang disepakati, lalu bisa dicairkan setelah selesai.",
];

export default function TabunganPage() {
  return (
    <ProgramPageShell program={program}>
      <p className="text-center text-lg leading-relaxed text-lav/80">
        Untuk kamu yang rencana nikahnya masih beberapa tahun lagi. Alifatimah bekerja sama dengan
        Bank Syariah Indonesia (BSI) agar dana nikahmu terkumpul sedikit demi sedikit.
      </p>
      <h2 className="mb-4 mt-10 text-3xl">Cara Kerja</h2>
      <ol className="grid list-decimal gap-2 pl-5 leading-relaxed text-lav/80 marker:text-gold">
        {STEPS.map((s) => <li key={s}>{s}</li>)}
      </ol>
      <div className="mt-8 rounded-2xl border border-gold/30 bg-white/[.04] p-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-gold">Contoh</p>
        <p className="mt-3 text-lg text-lav/80">Rp300.000 per bulan selama 3 tahun</p>
        <p className="mt-1 font-serif text-4xl">Rp10.800.000</p>
        <p className="mt-2 text-sm text-white/60">Total setoran. Ketentuan resmi mengikuti akad di BSI.</p>
      </div>
      <div className="mt-8 text-center">
        <Button href={waText("Halo Alifatimah, saya ingin daftar Tabungan Nikah bersama BSI.")} external size="lg">Daftar lewat WhatsApp</Button>
      </div>
    </ProgramPageShell>
  );
}
