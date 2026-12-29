import type { Metadata } from "next";
import { Suspense } from "react";
import { Manage } from "@/components/undangan/ClientPages";

export const metadata: Metadata = { title: "Kelola Undangan", robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string }> };

export default function ManagePage(props: Props) {
  return <Suspense><Kelola {...props} /></Suspense>;
}

async function Kelola({ params }: Props) {
  return <Manage slug={(await params).slug} />;
}
