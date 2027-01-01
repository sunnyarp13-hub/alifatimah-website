import type { Metadata } from "next";
import HalalTripAdmin from "@/components/HalalTripAdmin";

export const metadata: Metadata = { title: "Admin Halal Trip", robots: { index: false, follow: false } };

export default function Page() {
  return <HalalTripAdmin />;
}
