/**
 * Akses Wedding Kit. HANYA untuk server.
 * Kode klien disimpan di tabel `kalkulator` (supabase/kalkulator.sql), satu baris satu kode, ditandai jenis="kit",
 * jadi tidak perlu SQL baru. Terpisah dari kode Undangan Digital.
 */
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { listRows, removeRow, writeRow } from "@/lib/halal-trip-store";
import { adminReady, newCode } from "@/lib/undangan/codes";

export type KitCode = { id: number; code: string; client: string; createdAt: string };

const KIT = "kit";
const COOKIE = "wedding-kit";
export const ADMIN_PASS = "ADMIN";

export async function listKitCodes(): Promise<KitCode[]> {
  const rows = await listRows(KIT);
  return rows.map(([id, v]) => ({ ...(v as unknown as KitCode), id })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const findKitCode = async (code: string) => (await listKitCodes()).find((k) => k.code === code) ?? null;

export async function addKitCode(client: string) {
  const code = newCode();
  await writeRow(randomInt(1000, 2_000_000_000), { jenis: KIT, code, client, createdAt: new Date().toISOString() });
  return code;
}

export const removeKitCode = (id: number) => removeRow(id, KIT);

// Tanda tangan cookie bergantung pada ADMIN_PASSWORD: menggantinya mengeluarkan semua sesi.
const sign = (value: string) =>
  createHmac("sha256", `wedding-kit\n${process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""}\n${process.env.ADMIN_PASSWORD}`).update(value).digest("base64url");

export async function startSession(value: string) {
  (await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/",
    maxAge: value === ADMIN_PASS ? 60 * 60 * 12 : 60 * 60 * 24 * 365,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** Boleh membuka isi Wedding Kit? Kode yang sudah dicabut langsung tertolak. */
export async function hasAccess() {
  const [value, signature = ""] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!adminReady() || !value) return false;
  const expected = Buffer.from(sign(value));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  return value === ADMIN_PASS || Boolean(await findKitCode(value));
}
