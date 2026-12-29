/** Kode akses klien. HANYA untuk server. Satu kode untuk satu undangan. */
import { createHash, randomInt, timingSafeEqual } from "node:crypto";

// Tanpa 0/O dan 1/I/L agar tidak salah ketik.
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const block = () => Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
export const newCode = () => `ALF-${block()}-${block()}`;

/** Terima ketikan dengan huruf kecil, spasi, atau tanpa tanda hubung. */
export function cleanCode(input: unknown) {
  const raw = typeof input === "string" ? input.toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
  return /^ALF[A-Z0-9]{8}$/.test(raw) ? `ALF-${raw.slice(3, 7)}-${raw.slice(7)}` : "";
}

const digest = (v: string) => createHash("sha256").update(v).digest();
export const adminReady = () => (process.env.ADMIN_PASSWORD?.length ?? 0) >= 8;
export const isAdmin = (request: Request) => {
  let given = "";
  try { given = decodeURIComponent(request.headers.get("x-admin") ?? ""); } catch {}
  return adminReady() && timingSafeEqual(digest(given), digest(process.env.ADMIN_PASSWORD!));
};
