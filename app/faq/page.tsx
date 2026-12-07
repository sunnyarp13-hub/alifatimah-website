import type { Metadata } from "next";
import { PageHero, FaqSection, Closing } from "@/components/sections";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Pertanyaan yang sering ditanyakan seputar paket intimate wedding, booking, dan Wedding Showcase Alifatimah.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow="FAQ" title={<>Ada yang Ingin <em>Ditanyakan?</em></>} />
      <FaqSection />
      <Closing />
    </>
  );
}
