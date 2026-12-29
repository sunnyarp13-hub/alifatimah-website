import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/undangan/scene/ClientScene";
import { THEMES } from "@/lib/scene/config";

export const metadata: Metadata = { title: "Tema Undangan Video", robots: { index: false } };

export default function TemaPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-4xl">{THEMES.length} Tema <em>Undangan Video</em></h1>
        <p className="mt-3 text-white/70">Tekan gambar untuk memutar, atau tekan Ubah untuk mendesain sendiri.</p>
        <Link href="/undangan/studio" className="mt-5 inline-block rounded-full bg-gold px-6 py-3 text-sm font-semibold text-ink">Buka Studio</Link>
      </div>
      <Gallery />
    </section>
  );
}
