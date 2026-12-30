import { connection } from "next/server";
import { cleanVendors, getVendors, saveVendors } from "@/lib/kalkulator-store";
import { adminReady, isAdmin } from "@/lib/undangan/codes";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";

/** Daftar vendor untuk halaman klien. */
export async function GET() {
  await connection();
  try { return Response.json({ vendors: await getVendors() }); }
  catch (e) { return storeError(e); }
}

function refuse(request: Request) {
  if (limited(request, "kalkulator", 100)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  if (!adminReady()) return fail(503, "ADMIN_PASSWORD (minimal 8 karakter) belum diisi di server.");
  return isAdmin(request) ? null : fail(403, "Kata sandi admin salah.");
}

/** Memeriksa kata sandi sebelum formulir admin dibuka. */
export async function POST(request: Request) {
  return refuse(request) ?? Response.json({ ok: true });
}

export async function PUT(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const body = await readBody(request, 200_000);
  if (!body?.vendors) return fail(400, "Data tidak valid.");
  try {
    const vendors = cleanVendors(body.vendors);
    await saveVendors(vendors);
    return Response.json({ vendors });
  } catch (e) { return storeError(e); }
}
