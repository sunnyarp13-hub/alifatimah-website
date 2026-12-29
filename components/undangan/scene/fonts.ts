import { Great_Vibes } from "next/font/google";
import type { Fonts } from "@/lib/scene/renderer";

export const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script" });

/** Font canvas harus sudah dimuat sebelum digambar. */
export async function loadFonts(): Promise<Fonts> {
  const css = getComputedStyle(document.body);
  const family = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const fonts = { script: script.style.fontFamily, serif: family("--font-cormorant", "Georgia, serif"), sans: family("--font-jakarta", "system-ui, sans-serif") };
  await Promise.all([`400 40px ${fonts.script}`, `500 40px ${fonts.serif}`, `500 40px ${fonts.sans}`].map((f) => document.fonts.load(f))).catch(() => {});
  return fonts;
}
