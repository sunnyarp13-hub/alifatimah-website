import { checkAnswers } from "@/lib/shaf/fields";
import { own, register, remove } from "@/lib/shaf/store";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";

const owner = (request: Request) => [request.headers.get("x-code") ?? "", request.headers.get("x-key") ?? ""] as const;

export async function POST(request: Request) {
  if (limited(request, "shaf-daftar", 5)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  const body = await readBody(request, 20_000);
  if (body?.setuju !== true) return fail(400, "Setujui adab dan kebijakan data terlebih dahulu.");
  const checked = checkAnswers(body.data);
  if ("error" in checked) return fail(400, checked.error);
  try { return Response.json(await register(checked.data), { status: 201 }); }
  catch (e) { return storeError(e); }
}

export async function GET(request: Request) {
  if (limited(request, "shaf-cv", 60)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  try {
    const found = await own(...owner(request));
    return found ? Response.json(found) : fail(404, "CV tidak ditemukan. Periksa tautan pribadimu.");
  } catch (e) { return storeError(e); }
}

export async function DELETE(request: Request) {
  if (limited(request, "shaf-cv", 60)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  try {
    const found = await own(...owner(request));
    if (!found) return fail(404, "Data tidak ditemukan.");
    await remove(found.code);
    return Response.json({ ok: true });
  } catch (e) { return storeError(e); }
}
