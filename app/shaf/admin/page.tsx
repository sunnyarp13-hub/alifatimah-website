import type { Metadata } from "next";
import { Logo, Shell } from "@/components/shaf/Brand";
import ShafAdmin from "@/components/shaf/ShafAdmin";

export const metadata: Metadata = { title: { absolute: "Pengelola — 1 SHAF" }, robots: { index: false, follow: false } };

export default function Page() {
  return <Shell><Logo size={140} /><ShafAdmin /></Shell>;
}
