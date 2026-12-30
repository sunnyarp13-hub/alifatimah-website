import type { Metadata } from "next";
import { Logo, Shell } from "@/components/shaf/Brand";
import MyCv from "@/components/shaf/MyCv";

export const metadata: Metadata = { title: { absolute: "CV Ta'aruf — 1 SHAF" }, robots: { index: false, follow: false } };

export default function Page() {
  return <Shell><Logo size={160} /><MyCv /></Shell>;
}
