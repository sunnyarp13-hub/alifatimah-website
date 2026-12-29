import { cleanCode } from "@/lib/undangan/codes";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { clientKey, getCode } from "@/lib/undangan/store";

/** Pintu klien: kode akses saja. `slug` null berarti undangannya belum dibuat. */
export async function POST(request: Request) {
  if (limited(request, "masuk", 20)) return fail(429, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
  const code = cleanCode((await readBody(request, 500))?.code);
  try {
    const found = code ? await getCode(code) : null;
    if (!found) return fail(403, "Kode akses tidak dikenal. Periksa lagi atau minta ke Alifatimah.");
    if (!found.slug) return Response.json({ code, slug: null });
    const key = await clientKey(found.slug, code);
    return key ? Response.json({ code, slug: found.slug, key }) : fail(404, "Undangan untuk kode ini tidak ditemukan. Hubungi Alifatimah.");
  } catch (e) { return storeError(e); }
}
