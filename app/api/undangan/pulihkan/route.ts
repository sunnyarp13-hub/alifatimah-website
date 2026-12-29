import { cleanCode } from "@/lib/undangan/codes";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { getCode, resetKey } from "@/lib/undangan/store";

/** Tautan kelola hilang: kode yang sama menerbitkan tautan baru dan mematikan yang lama. */
export async function POST(request: Request) {
  if (limited(request, "buat", 10)) return fail(429, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
  const code = cleanCode((await readBody(request, 500))?.code);
  try {
    const found = code ? await getCode(code) : null;
    if (!found) return fail(403, "Kode akses tidak dikenal.");
    if (!found.slug) return fail(404, "Kode ini belum dipakai membuat undangan.");
    return Response.json({ slug: found.slug, key: await resetKey(found.slug) });
  } catch (e) { return storeError(e); }
}
