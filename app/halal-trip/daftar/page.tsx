import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import HalalTripForm from "@/components/HalalTripForm";
import { getTrips } from "@/lib/halal-trip-store";
import Account from "../Account";

export const metadata: Metadata = { title: "Daftar Halal Trip", description: "Daftar dan booking paket Halal Trip Alifatimah." };

async function Form({ searchParams }: { searchParams: Promise<{ paket?: string | string[] }> }) {
  await connection();
  const { paket } = await searchParams;
  const trips = await getTrips().catch((e) => { console.error(e); return []; });
  const options = trips.map(({ id, name, duration, price }) => ({ id, name, duration, price }));
  return <HalalTripForm trips={options} initial={options.some((t) => t.id === paket) ? String(paket) : ""} account={<Account />} />;
}

export default function Page({ searchParams }: { searchParams: Promise<{ paket?: string | string[] }> }) {
  return (
    <section className="star-pattern bg-ink px-5 py-14">
      <div className="mx-auto grid max-w-xl gap-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-gold">Halal Trip</p>
          <h1 className="mt-3 text-5xl">Daftar &amp; <em>Booking</em></h1>
        </div>
        <Suspense fallback={<p className="text-center text-lav/80">Memuat formulir…</p>}>
          <Form searchParams={searchParams} />
        </Suspense>
        <Link href="/halal-trip" className="text-center text-sm underline">← Kembali ke Halal Trip</Link>
      </div>
    </section>
  );
}
