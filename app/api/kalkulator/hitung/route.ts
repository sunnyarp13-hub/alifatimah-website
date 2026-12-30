import { estimate, getData } from "@/lib/kalkulator-store";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";

/** Menghitung total di server, supaya harga per vendor tidak perlu dikirim ke klien. */
export async function POST(request: Request) {
  if (limited(request, "hitung", 300)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  const body = await readBody(request, 20_000);
  const pax = Math.min(300, Math.max(100, Math.floor(Number(body?.pax) || 100)));
  const object = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  try { return Response.json(estimate(await getData(), pax, object(body?.chosen), object(body?.extras))); }
  catch (e) { return storeError(e); }
}
