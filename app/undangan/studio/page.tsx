import type { Metadata } from "next";
import { Studio } from "@/components/undangan/scene/ClientScene";

export const metadata: Metadata = { title: "Studio Undangan", robots: { index: false } };

export default function StudioPage() {
  return <Studio />;
}
