/** Penyimpanan di perangkat pembuat undangan dan bantuan berbagi. Hanya untuk klien. */
import { sanitize, themeConfig, THEMES, type SceneConfig } from "@/lib/scene/config";
import { sanitizeDetails, type Details } from "@/lib/undangan/details";

export const DRAFT = "alifatimah-studio";
export const EVENT = "alifatimah-acara";
export const OWNED = "alifatimah-undangan-saya";
export const STEP = "alifatimah-langkah";
export const CODE = "alifatimah-kode";
export const LINK = "alifatimah-tautan";
export const ADMIN_SESSION = "alifatimah-admin";
/** Undangan yang terakhir dikelola di HP ini, untuk tombol "Edit" di halaman undangannya. */
export const MANAGED = "alifatimah-kelola";
export type Owned = { slug: string; key: string };

export function read(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; }
}
export function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}
export const loadDesign = (): SceneConfig => { const d = read(DRAFT); return d ? sanitize(d) : themeConfig(THEMES[1].id); };
export const loadDetails = (): Details => sanitizeDetails(read(EVENT));
export const loadOwned = (): Owned | null => {
  const o = read(OWNED) as Owned | null;
  return o && typeof o.slug === "string" && typeof o.key === "string" ? o : null;
};

export async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch { window.prompt("Salin tautan ini:", text); return false; }
}

export const guestLink = (guestUrl: string, name: string) => `${guestUrl}?to=${encodeURIComponent(name)}`;
export const inviteText = (name: string, title: string, url: string) => `Assalamu'alaikum ${name},\n\nDengan memohon rahmat Allah, kami mengundang Anda ke pernikahan ${title}:\n${url}`;

/** Nomor Indonesia (08…, +62…) ke format wa.me; kosong berarti pengguna memilih kontak sendiri. */
export function whatsapp(text: string, phone = "") {
  const digits = phone.replace(/\D/g, "").replace(/^0/, "62").replace(/^8/, "628");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
