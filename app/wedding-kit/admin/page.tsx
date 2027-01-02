import type { Metadata } from "next";
import WeddingKitAdmin from "@/components/WeddingKitAdmin";
import { WEDDING_KIT } from "@/lib/wedding-kit";

export const metadata: Metadata = { title: `Admin ${WEDDING_KIT.name}`, robots: { index: false, follow: false } };

export default function Page() {
  return <WeddingKitAdmin />;
}
