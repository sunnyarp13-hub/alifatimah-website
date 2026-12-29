import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Invitation from "@/components/undangan/Invitation";
import { formatDate } from "@/lib/scene/renderer";
import { getInvitation, getInvitees, listGuests } from "@/lib/undangan/store";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ to?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getInvitation((await params).slug).catch(() => null);
  if (!data) return { title: "Undangan", robots: { index: false, follow: false } };
  const title = `Undangan ${data.design.bride} & ${data.design.groom}`;
  return { title, description: formatDate(data.design.date), openGraph: { title, description: formatDate(data.design.date) }, robots: { index: false, follow: false } };
}

export default function GuestPage(props: Props) {
  return <Suspense fallback={<p role="status" className="grid min-h-screen place-content-center font-serif text-2xl italic">Menyiapkan…</p>}><Guest {...props} /></Suspense>;
}

async function Guest({ params, searchParams }: Props) {
  const { slug } = await params;
  const data = await getInvitation(slug);
  if (!data) notFound();
  const { to } = await searchParams;
  // Tamu lain hanya melihat nama dan ucapan, bukan rincian kehadiran.
  const wishes = (await listGuests(slug)).filter((g) => g.message).slice(0, 100).map(({ name, message }) => ({ name, message }));
  const name = (typeof to === "string" ? to : "").slice(0, 60);
  const found = name ? (await getInvitees(slug)).find((g) => g.name.toLowerCase() === name.toLowerCase()) : undefined;
  return <Invitation slug={slug} to={name} pax={found?.pax ?? 0} qrName={found?.name ?? ""} design={data.design} details={data.details} wishes={wishes} />;
}
