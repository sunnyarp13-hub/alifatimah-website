import type { Metadata } from "next";
import { Suspense } from "react";
import { Greeting } from "@/components/undangan/ClientPages";

export const metadata: Metadata = { title: "Layar Sapa", robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string }> };

export default function SapaPage(props: Props) {
  return <Suspense><Sapa {...props} /></Suspense>;
}

async function Sapa({ params }: Props) {
  return <Greeting slug={(await params).slug} />;
}
