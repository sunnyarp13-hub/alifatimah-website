import type { Metadata } from "next";
import { ProgramPageShell, waText } from "@/components/Program";
import { Button } from "@/components/ui";
import { PROGRAMS, SEDEKAH_ACCOUNT } from "@/lib/programs";

const program = PROGRAMS[4];
export const metadata: Metadata = { title: program.title, description: program.summary };

export default function SedekahPage() {
  return (
    <ProgramPageShell program={program}>
      <p className="text-center text-lg leading-relaxed text-lav/80">
        Untuk para penghafal Al-Qur’an dan aktivis dakwah. Alifatimah bekerja sama dengan BAZNAS dan
        DT Peduli melalui program CSR, serta membuka pintu bagi para aghnia yang ingin berbagi rezeki.
      </p>
      <p className="mt-5 text-center leading-relaxed text-lav/80">
        Bantuan diberikan lewat kajian pranikah, dengan kafalah yang diperuntukkan bagi tabungan nikah
        peserta. Penerima ditentukan lewat seleksi dan sesuai dana yang tersedia.
      </p>
      <div className="mt-10 rounded-2xl border border-gold/30 bg-white/[.04] p-6 text-center">
        <h2 className="text-3xl">Ikut Bersedekah</h2>
        {SEDEKAH_ACCOUNT ? (
          <>
            <p className="mt-3 text-lav/80">{SEDEKAH_ACCOUNT.bank}</p>
            <p className="mt-1 select-all font-serif text-4xl">{SEDEKAH_ACCOUNT.number}</p>
            <p className="mt-1 text-lav/80">a.n. {SEDEKAH_ACCOUNT.holder}</p>
          </>
        ) : (
          <p className="mt-3 text-lav/80">Hubungi admin untuk informasi rekening donasi.</p>
        )}
        <div className="mt-6">
          <Button href={waText("Halo Alifatimah, saya ingin bersedekah untuk program Sedekah Nikah.")} external variant="ghost">Konfirmasi lewat WhatsApp</Button>
        </div>
      </div>
      <div className="mt-8 text-center">
        <Button href={waText("Halo Alifatimah, saya ingin mendaftar sebagai calon penerima Sedekah Nikah.")} external size="lg">Daftar sebagai calon penerima</Button>
      </div>
    </ProgramPageShell>
  );
}
