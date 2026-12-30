import type { Metadata } from "next";
import { ProgramPageShell, waText } from "@/components/Program";
import { Button } from "@/components/ui";
import { PROGRAMS } from "@/lib/programs";

const program = PROGRAMS[0];
export const metadata: Metadata = { title: program.title, description: program.summary };

export default function TunaiPage() {
  return (
    <ProgramPageShell program={program}>
      <p className="text-center text-lg leading-relaxed text-lav/80">
        Untuk kamu yang biayanya sudah siap. Pilih paket pernikahan Islami, lakukan pembayaran,
        dan tim kami mendampingi persiapanmu sampai hari H.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/paket" size="lg">Lihat paket</Button>
        <Button href={waText("Halo Alifatimah, saya ingin konsultasi paket pernikahan dengan pembayaran tunai.")} external variant="ghost" size="lg">Konsultasi lewat WhatsApp</Button>
      </div>
    </ProgramPageShell>
  );
}
