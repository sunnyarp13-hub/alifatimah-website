import type { Metadata } from "next";
import { Wizard } from "@/components/undangan/ClientPages";

export const metadata: Metadata = { title: "Buat Undangan Digital", description: "Buat undangan pernikahan digital Islami langsung dari HP." };

export default function BuatPage() {
  return <Wizard />;
}
