import { broken, refuse } from "@/app/api/halal-trip/guard";
import { MAX_PACKAGES, cleanPackages } from "@/lib/paket";
import { getPackages, savePackages } from "@/lib/paket-store";
import { fail, readBody } from "@/lib/undangan/http";

/** Untuk admin: membuka daftar setelah kata sandi benar. */
export async function POST(request: Request) {
  const no = refuse(request);
  if (no) return no;
  try { return Response.json({ packages: await getPackages() }, { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { return broken(e); }
}

export async function PUT(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const body = await readBody(request, 300_000);
  if (!Array.isArray(body?.packages)) return fail(400, "Data tidak terbaca.");
  const packages = cleanPackages(body.packages);
  if (packages.length !== body.packages.length) return fail(400, `Setiap paket wajib punya nama (maksimal ${MAX_PACKAGES} paket).`);
  try { await savePackages(packages); return Response.json({ packages }); }
  catch (e) { return broken(e); }
}
