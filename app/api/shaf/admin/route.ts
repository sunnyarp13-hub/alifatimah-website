import { STATUSES, type Status } from "@/lib/shaf/fields";
import { listAll, remove, setStatus } from "@/lib/shaf/store";
import { adminReady, isAdmin } from "@/lib/undangan/codes";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";

function refuse(request: Request) {
  if (limited(request, "shaf-admin", 100)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  if (!adminReady()) return fail(503, "ADMIN_PASSWORD (minimal 8 karakter) belum diisi di server.");
  return isAdmin(request) ? null : fail(403, "Kata sandi admin salah.");
}

export async function GET(request: Request) {
  const no = refuse(request);
  if (no) return no;
  try { return Response.json({ participants: await listAll() }); }
  catch (e) { return storeError(e); }
}

export async function PATCH(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const body = await readBody(request, 500);
  const status = body?.status as Status;
  if (typeof body?.code !== "string" || !STATUSES.includes(status)) return fail(400, "Data tidak valid.");
  try { await setStatus(body.code, status); return Response.json({ ok: true }); }
  catch (e) { return storeError(e); }
}

export async function DELETE(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const code = (await readBody(request, 500))?.code;
  if (typeof code !== "string") return fail(400, "Data tidak valid.");
  try { await remove(code); return Response.json({ ok: true }); }
  catch (e) { return storeError(e); }
}
