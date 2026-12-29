import { sanitize } from "@/lib/scene/config";
import { sanitizeDetails } from "@/lib/undangan/details";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { cleanCode } from "@/lib/undangan/codes";
import { createInvitation, getCode, slugTaken, validSlug } from "@/lib/undangan/store";

export async function POST(request: Request) {
  if (limited(request, "buat", 10)) return fail(429, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
  const body = await readBody(request, 3_500_000);
  if (!body) return fail(413, "Data tidak valid atau gambar terlalu besar.");
  const code = cleanCode(body.code);
  const used = "Kode ini sudah dipakai. Gunakan tautan kelola Anda, atau pulihkan tautan.";
  const custom = typeof body.link === "string" ? body.link.trim().toLowerCase() : "";
  if (custom && !validSlug(custom)) return fail(400, "Nama tautan: 3-60 karakter, huruf kecil, angka, dan tanda hubung.");
  try {
    const found = code ? await getCode(code) : null;
    if (!found) return fail(403, "Kode akses tidak dikenal. Minta kode ke Alifatimah.");
    if (found.slug) return fail(409, used);
    if (custom && (await slugTaken(custom))) return fail(409, "Nama tautan sudah dipakai. Pilih nama lain.");
    const made = await createInvitation(code, sanitize(body.design), sanitizeDetails(body.details), custom);
    return made ? Response.json(made, { status: 201 }) : fail(409, used);
  } catch (e) { return storeError(e); }
}
