/** Penyimpanan di perangkat pembuat undangan dan bantuan berbagi. Hanya untuk klien. */
import { sanitize, themeConfig, THEMES, type SceneConfig } from "@/lib/scene/config";
import { sanitizeDetails, type Details } from "@/lib/undangan/details";

export const DRAFT = "alifatimah-studio";
export const EVENT = "alifatimah-acara";
export const OWNED = "alifatimah-undangan-saya";
export type Owned = { slug: string; key: string };

export function read(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; }
}
export function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
export const loadDesign = (): SceneConfig => { const d = read(DRAFT); return d ? sanitize(d) : themeConfig(THEMES[1].id); };
export const loadDetails = (): Details => {
  const raw = read(EVENT) as { style?: string } | null;
  // Undangan baru memakai tema Foto.
  return { ...sanitizeDetails(raw), ...(!raw?.style && !loadOwned() && { style: "foto" as const }) };
};
export const loadOwned = (): Owned | null => {
  const o = read(OWNED) as Owned | null;
  return o && typeof o.slug === "string" && typeof o.key === "string" ? o : null;
};

export async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch { window.prompt("Salin tautan ini:", text); return false; }
}

/** Nomor Indonesia (08…, +62…) ke format wa.me; kosong berarti pengguna memilih kontak sendiri. */
export function whatsapp(text: string, phone = "") {
  const digits = phone.replace(/\D/g, "").replace(/^0/, "62").replace(/^8/, "628");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
