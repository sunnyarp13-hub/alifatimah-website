import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ThemePlayer } from "@/components/undangan/scene/ClientScene";
import { THEMES } from "@/lib/scene/config";

export const metadata: Metadata = { title: "Pratinjau Tema", robots: { index: false } };

export function generateStaticParams() {
  return THEMES.map(({ id }) => ({ id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!THEMES.some((t) => t.id === id)) notFound();
  return <ThemePlayer id={id} />;
}
