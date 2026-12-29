import { sanitize } from "@/lib/scene/config";
import { sanitizeDetails } from "@/lib/undangan/details";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { createInvitation } from "@/lib/undangan/store";

export async function POST(request: Request) {
  if (limited(request, "buat", 10)) return fail(429, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
  const body = await readBody(request, 3_500_000);
  if (!body) return fail(413, "Data tidak valid atau gambar terlalu besar.");
  try { return Response.json(await createInvitation(sanitize(body.design), sanitizeDetails(body.details)), { status: 201 }); }
  catch (e) { return storeError(e); }
}
