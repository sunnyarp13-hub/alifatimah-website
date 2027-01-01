import { estimate, getData, packageFor } from "@/lib/kalkulator-store";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";

/** Menghitung total di server, supaya harga per vendor tidak perlu dikirim ke klien. */
export async function POST(request: Request) {
  if (limited(request, "hitung", 300)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  const body = await readBody(request, 20_000);
  const pax = Math.min(300, Math.max(100, Math.floor(Number(body?.pax) || 100)));
  const object = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const budget = Math.floor(Number(body?.budget) || 0);
  try {
    const data = await getData();
    if (budget > 0) return Response.json(packageFor(data, budget));
    return Response.json({ pax, ...estimate(data, pax, object(body?.chosen), object(body?.extras)) });
  }
  catch (e) { return storeError(e); }
}
