import type { Metadata } from "next";
import PaketAdmin from "@/components/PaketAdmin";

export const metadata: Metadata = { title: "Admin Paket", robots: { index: false, follow: false } };

export default function Page() {
  return <PaketAdmin />;
}
