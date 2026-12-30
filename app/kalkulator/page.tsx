import type { Metadata } from "next";
import { PageHero } from "@/components/sections";
import { PRICING } from "@/lib/site";
import Kalkulator from "@/components/Kalkulator";

export const metadata: Metadata = {
  title: "Hitung Budget Intimate Wedding",
  description: "Hitung estimasi biaya Intimate Wedding 100–300 pax dan pilih sendiri vendornya.",
};

export default function KalkulatorPage() {
  return (
    <>
      <PageHero eyebrow="Intimate Wedding" title={<>Hitung Budget <em>Intimate Wedding</em> Anda</>}
        text={`Paket all in 100 pax ${PRICING.short}. Ganti vendor sesuai selera, harganya langsung terhitung.`} />
      <Kalkulator />
    </>
  );
}
