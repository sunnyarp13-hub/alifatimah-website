import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { isSheetUrl, syncSheet } from "@/lib/undangan/sheet";
import { isOwner, saveSheet } from "@/lib/undangan/store";

/** Simpan (atau putuskan, bila kosong) alamat Google Sheet dan langsung kirim datanya. */
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (limited(request, "sheet", 40)) return fail(429, "Terlalu banyak percobaan. Coba lagi sebentar.");
  const body = await readBody(request, 1000);
  const url = typeof body?.url === "string" ? body.url.trim() : null;
  if (url === null || (url && !isSheetUrl(url))) return fail(400, "Alamat harus berbentuk https://script.google.com/macros/s/…/exec");
  try {
    if (!(await isOwner(slug, request.headers.get("x-kunci") ?? ""))) return fail(403, "Tautan kelola tidak cocok.");
    await saveSheet(slug, url);
    return Response.json({ url, status: await syncSheet(slug, new URL(request.url).origin) });
  } catch (e) { return storeError(e); }
}
