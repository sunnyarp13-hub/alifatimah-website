import { connection } from "next/server";
import { NoTable, cleanList, getData, saveData, vendorNames } from "@/lib/kalkulator-store";
import { adminReady, isAdmin } from "@/lib/undangan/codes";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { VENDORS, type Vendors } from "@/lib/vendors";

const broken = (e: unknown) =>
  e instanceof NoTable ? fail(503, "Tabel kalkulator belum dibuat di Supabase.") : storeError(e);

/** Untuk halaman klien: nama vendor saja, tanpa harga. */
export async function GET() {
  await connection();
  try { const { vendors, addons } = await getData();
    return Response.json({ vendors: vendorNames(vendors), addons: vendorNames(addons) });
  }
  catch (e) { return broken(e); }
}

function refuse(request: Request) {
  if (limited(request, "kalkulator", 100)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  if (!adminReady()) return fail(503, "ADMIN_PASSWORD (minimal 8 karakter) belum diisi di server.");
  return isAdmin(request) ? null : fail(403, "Kata sandi admin salah.");
}

/** Untuk admin: daftar lengkap termasuk harga vendor. */
export async function POST(request: Request) {
  const no = refuse(request);
  if (no) return no;
  try { return Response.json(await getData(), { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { return broken(e); }
}

/** Menyimpan satu layanan, agar layanan lain yang diubah orang lain tidak tertimpa. */
export async function PUT(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const body = await readBody(request, 40_000);
  const key = String(body?.key) as keyof Vendors;
  const list = cleanList(body?.list);
  if (!Object.hasOwn(VENDORS, key) || !list.length) return fail(400, "Minimal satu vendor dengan nama.");
  try {
    const data = await getData();
    data.vendors[key] = list;
    data.addons[key] = cleanList(body?.addons);
    await saveData(data);
    return Response.json(data);
  } catch (e) { return broken(e); }
}
