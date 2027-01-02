import type { Metadata } from "next";
import { waText } from "@/components/Program";
import WeddingKitLogin from "@/components/WeddingKitLogin";
import { WEDDING_KIT } from "@/lib/wedding-kit";

export const metadata: Metadata = { title: `Masuk Klien ${WEDDING_KIT.name}`, robots: { index: false, follow: false } };

export default function Page() {
  return <WeddingKitLogin askCode={waText(WEDDING_KIT.askCode)} />;
}
