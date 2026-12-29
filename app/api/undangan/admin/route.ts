import { adminReady, cleanCode, isAdmin, newCode } from "@/lib/undangan/codes";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { addCode, adminKey, listCodes, removeCode, staffKey } from "@/lib/undangan/store";

function refuse(request: Request) {
  if (limited(request, "admin", 100)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  if (!adminReady()) return fail(503, "ADMIN_PASSWORD (minimal 8 karakter) belum diisi di server.");
  return isAdmin(request) ? null : fail(403, "Kata sandi admin salah.");
}

export async function GET(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const query = new URL(request.url).searchParams;
  const slug = query.get("petugas");
  const manage = query.get("kelola");
  try {
    if (manage !== null) {
      const key = await adminKey(manage);
      return key ? Response.json({ key }) : fail(404, "Undangan tidak ditemukan.");
    }
    if (slug === null) return Response.json({ codes: await listCodes() });
    const key = await staffKey(slug);
    return key ? Response.json({ key }) : fail(404, "Undangan tidak ditemukan.");
  } catch (e) { return storeError(e); }
}

export async function POST(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const body = await readBody(request, 500);
  const client = typeof body?.client === "string" ? body.client.trim().slice(0, 60) : "";
  if (!client) return fail(400, "Isi nama klien.");
  try {
    const code = newCode();
    await addCode(code, client);
    return Response.json({ code }, { status: 201 });
  } catch (e) { return storeError(e); }
}

export async function DELETE(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const code = cleanCode((await readBody(request, 500))?.code);
  if (!code) return fail(400, "Kode tidak valid.");
  try { await removeCode(code); return Response.json({ ok: true }); }
  catch (e) { return storeError(e); }
}
