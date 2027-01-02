import { visible } from "@/lib/undangan/sections";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Invitation from "@/components/undangan/Invitation";
import { formatDate } from "@/lib/scene/renderer";
import { cleanName, isWishOnly, SLOT } from "@/lib/undangan/details";
import { getInvitation, getInvitees, listGuests, listPhotos } from "@/lib/undangan/store";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ to?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getInvitation(slug).catch(() => null);
  if (!data) return { title: "Undangan", robots: { index: false, follow: false } };
  const title = data.details.title || `Undangan ${data.design.bride} & ${data.design.groom}`;
  const description = [formatDate(data.design.date), data.details.venue].filter(Boolean).join(" · ");
  // Pratinjau WhatsApp memakai foto sampul; tanpa itu foto galeri pertama.
  const photos = await listPhotos(slug).catch(() => []);
  const photo = photos.find((p) => p.n === SLOT.cover) ?? photos.find((p) => p.n < SLOT.cover);
  const images = [photo ? `/api/undangan/${slug}/foto?n=${photo.n}&v=${photo.version}` : "/images/logo.jpg"];
  return { title: { absolute: `${title} | Alifatimah Digital Invitation` }, description, openGraph: { title, description, images, siteName: "Alifatimah Digital Invitation", url: `/undangan/${slug}` }, twitter: { card: "summary_large_image", title, description, images }, robots: { index: false, follow: false } };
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
  const guests = await listGuests(slug);
  const wishes = guests.filter((g) => g.message).slice(0, 100).map(({ name, message }) => ({ name, message }));
  // Tautan lama yang masih memakai nomor urut tetap mengenali tamunya.
  const name = cleanName((typeof to === "string" ? to : "").slice(0, 60));
  const found = name ? (await getInvitees(slug)).find((g) => g.name.toLowerCase() === name.toLowerCase()) : undefined;
  // Tamu di daftar langsung mendapat QR; disembunyikan bila jawaban terakhirnya "berhalangan".
  const reply = found && guests.find((g) => !isWishOnly(g) && g.name.toLowerCase() === found.name.toLowerCase());
  const ticket = found && { name: found.name, vip: found.vip, vvip: found.vvip, table: found.table, count: reply?.attendance === "hadir" ? reply.count : 0, declined: reply?.attendance === "tidak" };
  // Galeri dilewati bila tabel foto belum dibuat.
  const photos = await listPhotos(slug).catch(() => []);
  return <Invitation slug={slug} to={name} pax={found?.pax ?? 0} ticket={ticket ?? null} photos={photos} design={data.design} details={visible(data.details)} wishes={wishes} />;
}
