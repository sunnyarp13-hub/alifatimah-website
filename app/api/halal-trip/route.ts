import { cleanTrips } from "@/lib/halal-trip";
import { getTrips, saveTrips } from "@/lib/halal-trip-store";
import { fail, readBody } from "@/lib/undangan/http";
import { broken, refuse } from "./guard";

/** Untuk admin: membuka daftar setelah kata sandi benar. */
export async function POST(request: Request) {
  const no = refuse(request);
  if (no) return no;
  try { return Response.json({ trips: await getTrips() }, { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { return broken(e); }
}

export async function PUT(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const body = await readBody(request, 120_000);
  if (!Array.isArray(body?.trips)) return fail(400, "Data tidak terbaca.");
  const trips = cleanTrips(body.trips);
  if (trips.length !== body.trips.length) return fail(400, "Setiap paket wajib punya nama tempat (maksimal 60 paket).");
  try { await saveTrips(trips); return Response.json({ trips }); }
  catch (e) { return broken(e); }
}
