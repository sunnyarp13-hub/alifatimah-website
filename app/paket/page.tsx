import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import PaketKatalog from "@/components/PaketKatalog";
import { PageHero, PackageDetail, Closing } from "@/components/sections";
import { Button } from "@/components/ui";
import { NoTable } from "@/lib/kalkulator-store";
import { DEFAULT_PACKAGES, type Package } from "@/lib/paket";
import { getPackages } from "@/lib/paket-store";
import { StoreOff } from "@/lib/undangan/store";

export const metadata: Metadata = {
  title: "Paket Wedding",
  description: "Paket wedding Alifatimah: intimate wedding sebagai paket utama, Habasyi, paket akad Ruby dan Beryl, serta akad dengan venue. Price list 2027.",
};

async function Katalog() {
  await connection();
  let packages: Package[];
  try { packages = await getPackages(); }
  catch (e) {
    // Belum ada database: isi bawaan. Gangguan lain: jangan tampilkan harga yang mungkin sudah usang.
    if (!(e instanceof StoreOff || e instanceof NoTable)) console.error(e);
    packages = e instanceof StoreOff || e instanceof NoTable ? DEFAULT_PACKAGES : [];
  }
  return <PaketKatalog packages={packages} />;
}

export default function PaketPage() {
  return (
    <>
      <PageHero eyebrow="Paket Wedding" title={<>Intimate Wedding, <em>Terintegrasi</em> &amp; Transparan</>}
        text="Isi paket jelas sejak awal, dari venue hingga crew wedding organizer." />
      <div className="bg-ink pb-8 text-center">
        <Button href="#semua-paket" variant="ghost">Lihat semua paket</Button>
      </div>
      <PackageDetail />
      <Suspense fallback={<p id="semua-paket" className="bg-ink py-20 text-center text-lav/80">Memuat paket…</p>}>
        <Katalog />
      </Suspense>
      <p className="bg-ink pt-8 text-center">
        <Link href="/paket/admin" className="inline-block min-h-11 text-sm text-white/60 underline">Masuk Admin: ubah harga &amp; fasilitas</Link>
      </p>
      <Closing />
    </>
  );
}
