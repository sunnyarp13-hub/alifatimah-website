import type { Metadata } from "next";
import { Admin } from "@/components/undangan/ClientPages";

export const metadata: Metadata = { title: "Admin Undangan", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <Admin />;
}
