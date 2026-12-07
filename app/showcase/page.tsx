import type { Metadata } from "next";
import { ShowcaseSection, Closing } from "@/components/sections";

export const metadata: Metadata = {
  title: "Wedding Showcase",
  description: "Daftar Alifatimah Wedding Showcase. Tempat terbatas hanya untuk 5 pasangan. Lihat langsung dekorasi, venue, dan konsultasi paket wedding.",
};

export default function ShowcasePage() {
  return (
    <>
      <ShowcaseSection asH1 />
      <Closing />
    </>
  );
}
