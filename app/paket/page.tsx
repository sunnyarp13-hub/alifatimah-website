import type { Metadata } from "next";
import { PageHero, PackageDetail, Closing } from "@/components/sections";

export const metadata: Metadata = {
  title: "Paket Intimate Wedding Islami",
  description: "Paket Intimate Wedding Islami untuk 100 pax: venue, katering, dekorasi, busana syar’i, fotografi, MC, dan wedding organizer.",
};

export default function PaketPage() {
  return (
    <>
      <PageHero eyebrow="Paket Wedding" title={<>Intimate Wedding, <em>Terintegrasi</em> &amp; Transparan</>}
        text="Isi paket jelas sejak awal, dari venue hingga crew wedding organizer." />
      <PackageDetail />
      <Closing />
    </>
  );
}
