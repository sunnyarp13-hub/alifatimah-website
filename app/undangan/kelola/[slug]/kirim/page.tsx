import type { Metadata } from "next";
import { Suspense } from "react";
import { SendList } from "@/components/undangan/ClientPages";

export const metadata: Metadata = { title: "Kirim Undangan", robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string }> };

export default function SendPage(props: Props) {
  return <Suspense><Kirim {...props} /></Suspense>;
}

async function Kirim({ params }: Props) {
  return <SendList slug={(await params).slug} />;
}
