import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPhotos } from "@/components/undangan/ClientPages";

export const metadata: Metadata = { title: "Foto Undangan", robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string }> };

export default function FotoPage(props: Props) {
  return <Suspense><Foto {...props} /></Suspense>;
}

async function Foto({ params }: Props) {
  return <AdminPhotos slug={(await params).slug} />;
}
