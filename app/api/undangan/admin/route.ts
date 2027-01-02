import { adminReady, cleanCode, isAdmin, newCode } from "@/lib/undangan/codes";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { isSheetUrl, syncCrm } from "@/lib/undangan/sheet";
import { addCode, adminKey, getCrm, listCodes, listSlugs, removeCode, saveCrm, staffKey, validSlug } from "@/lib/undangan/store";

function refuse(request: Request, bucket = "admin", max = 100) {
  if (limited(request, bucket, max)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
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
    if (query.has("crm")) return Response.json({ url: await getCrm(), slugs: await listSlugs() });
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

/** Spreadsheet CRM: simpan alamatnya (kosong berarti diputus). */
export async function PUT(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const body = await readBody(request, 1000);
  const url = typeof body?.url === "string" ? body.url.trim() : null;
  if (url === null || (url && !isSheetUrl(url))) return fail(400, "Alamat harus berbentuk https://script.google.com/macros/s/…/exec");
  try { await saveCrm(url); return Response.json({ url }); }
  catch (e) {
    if (String(e).includes("pengaturan")) return fail(503, "Jalankan dulu supabase/crm.sql di Supabase.");
    return storeError(e);
  }
}

/** Kirim tamu satu undangan ke CRM. */
export async function PATCH(request: Request) {
  // Mengirim semua undangan berarti banyak permintaan beruntun.
  const no = refuse(request, "crm", 2000);
  if (no) return no;
  const slug = (await readBody(request, 500))?.slug;
  if (typeof slug !== "string" || !validSlug(slug)) return fail(400, "Undangan tidak dikenal.");
  try { return Response.json({ status: await syncCrm(slug, new URL(request.url).origin) }); }
  catch (e) { return storeError(e); }
}

export async function DELETE(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const code = cleanCode((await readBody(request, 500))?.code);
  if (!code) return fail(400, "Kode tidak valid.");
  try { await removeCode(code); return Response.json({ ok: true }); }
  catch (e) { return storeError(e); }
}
