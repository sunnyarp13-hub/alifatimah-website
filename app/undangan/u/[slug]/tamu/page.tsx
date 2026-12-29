import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import GuestForm from "@/components/undangan/GuestForm";
import { getInvitation, listGuests } from "@/lib/undangan/store";

export const metadata: Metadata = { title: "Buku Tamu", robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string }> };

export default function GuestBookPage(props: Props) {
  return <Suspense fallback={<p role="status" className="grid min-h-screen place-content-center font-serif text-2xl italic">Menyiapkan…</p>}><GuestBook {...props} /></Suspense>;
}

async function GuestBook({ params }: Props) {
  const { slug } = await params;
  const data = await getInvitation(slug);
  if (!data) notFound();
  const wishes = (await listGuests(slug)).filter((g) => g.message).slice(0, 100).map(({ name, message }) => ({ name, message }));
  return (
    <div className="min-h-screen bg-[#f7f1f9] px-5 py-10 text-center text-ink">
      <div className="mx-auto max-w-md">
        <p className="text-xs uppercase tracking-[.3em] text-muted">Buku Tamu</p>
        <h1 className="mb-6 mt-2 text-4xl">{data.design.bride} &amp; {data.design.groom}</h1>
        <GuestForm slug={slug} initial={wishes} />
      </div>
    </div>
  );
}
