import type { Metadata } from "next";
import { SharedPlayer } from "@/components/undangan/scene/ClientScene";

export const metadata: Metadata = { title: "Undangan Pernikahan", robots: { index: false, follow: false } };

export default function LihatPage() {
  return <SharedPlayer />;
}
