import type { Metadata } from "next";
import KalkulatorAdmin from "@/components/KalkulatorAdmin";

export const metadata: Metadata = { title: "Admin Vendor Kalkulator", robots: { index: false, follow: false } };

export default function Page() {
  return <KalkulatorAdmin />;
}
