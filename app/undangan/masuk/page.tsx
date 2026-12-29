import type { Metadata } from "next";
import { ClientLogin } from "@/components/undangan/ClientPages";

export const metadata: Metadata = { title: "Masuk Klien", robots: { index: false, follow: false } };

export default function MasukPage() {
  return <ClientLogin />;
}
