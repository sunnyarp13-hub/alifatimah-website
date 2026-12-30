import type { Metadata } from "next";
import { ProgramPageShell, waText } from "@/components/Program";
import { Button } from "@/components/ui";
import { PROGRAMS } from "@/lib/programs";

const program = PROGRAMS[1];
export const metadata: Metadata = { title: program.title, description: program.summary };

export default function TabunganPage() {
  return (
    <ProgramPageShell program={program}>
      <p className="text-center text-lg leading-relaxed text-lav/80">
        Program ini sedang kami siapkan. Penjelasan lengkapnya akan hadir di halaman ini.
      </p>
      <div className="mt-8 text-center">
        <Button href={waText("Halo Alifatimah, saya tertarik dengan program Tabungan Berjangka. Mohon dikabari kalau sudah dibuka.")} external size="lg">Kabari saya</Button>
      </div>
    </ProgramPageShell>
  );
}
