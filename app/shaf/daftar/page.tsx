import type { Metadata } from "next";
import { Logo, Shell } from "@/components/shaf/Brand";
import RegisterForm from "@/components/shaf/RegisterForm";

export const metadata: Metadata = { title: { absolute: "Daftar Ta'aruf — 1 SHAF" }, robots: { index: false, follow: false } };

export default function Page() {
  return <Shell><Logo size={180} /><RegisterForm /></Shell>;
}
