import type { Metadata } from "next";
import { PageHero } from "@/components/sections";
import { PRICING } from "@/lib/site";
import Kalkulator from "@/components/Kalkulator";

export const metadata: Metadata = {
  title: "Kalkulator Wedding",
  description: "Hitung estimasi biaya pernikahan Intimate (100–300 pax) atau Signature (di atas 300 pax) dan pilih vendornya.",
};

export default function KalkulatorPage() {
  return (
    <>
      <PageHero eyebrow="Kalkulator Wedding" title={<>Hitung <em>Hari Bahagiamu</em></>}
        text={`Pilih Intimate atau Signature, lalu hitung dari budget atau racik sendiri. Paket 100 pax ${PRICING.short}.`} />
      <Kalkulator />
    </>
  );
}
