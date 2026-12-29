import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckIn } from "@/components/undangan/ClientPages";

export const metadata: Metadata = { title: "Absensi Tamu", robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string }> };

export default function HadirPage(props: Props) {
  return <Suspense><Hadir {...props} /></Suspense>;
}

async function Hadir({ params }: Props) {
  return <CheckIn slug={(await params).slug} />;
}
