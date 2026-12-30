import type { Metadata } from "next";
import { ProgramPageShell, waText } from "@/components/Program";
import { Button } from "@/components/ui";
import { PROGRAMS } from "@/lib/programs";
import { PRICING } from "@/lib/site";

const program = PROGRAMS[3];
export const metadata: Metadata = { title: program.title, description: program.summary };

const price = Number(PRICING.amount.replace(/\D/g, ""));
const rupiah = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
const EXAMPLE = [
  ["Harga paket", rupiah(price)],
  ["Dibayar sebelum acara (minimal 80%)", rupiah(price * 0.8)],
  ["Sisa (maksimal 20%)", rupiah(price * 0.2)],
  ["Cicilan per bulan, bila 6 bulan", rupiah((price * 0.2) / 6)],
];

export default function NdbkPage() {
  return (
    <ProgramPageShell program={program}>
      <p className="text-center text-lg leading-relaxed text-lav/80">
        Khusus paket Intimate Wedding {PRICING.short}. Bayar minimal 80% sebelum acara, lalu sisanya
        dicicil ke Alifatimah paling lama 6 bulan setelah acara, sesuai perjanjian tertulis.
      </p>
      <h2 className="mb-4 mt-10 text-3xl">Contoh Perhitungan</h2>
      <dl className="divide-y divide-white/10 rounded-2xl border border-gold/30 bg-white/[.04] px-5">
        {EXAMPLE.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-4"><dt className="text-lav/80">{k}</dt><dd className="font-semibold">{v}</dd></div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-white/60">Untuk paket di atas Intimate Wedding: segera hadir.</p>
      <div className="mt-8 text-center">
        <Button href={waText("Halo Alifatimah, saya ingin mengajukan Nikah Dulu Bayar Kemudian untuk paket Intimate Wedding.")} external size="lg">Ajukan lewat WhatsApp</Button>
      </div>
    </ProgramPageShell>
  );
}
