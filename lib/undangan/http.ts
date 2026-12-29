import { StoreOff } from "./store";

const hits = new Map<string, number[]>();
/** Pembatas sederhana per alamat IP (per instance server), untuk menahan spam ringan. */
export function limited(request: Request, bucket: string, max: number) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "lokal";
  const now = Date.now();
  const recent = (hits.get(`${bucket}:${ip}`) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(`${bucket}:${ip}`, recent);
  return recent.length > max;
}

export const fail = (status: number, message: string) => Response.json({ message }, { status });

export async function readBody(request: Request, max: number): Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get("content-length") ?? 0) > max) return null;
  const raw = await request.text();
  if (raw.length > max) return null;
  try { const v = JSON.parse(raw); return v && typeof v === "object" ? v : null; }
  catch { return null; }
}

export function storeError(e: unknown) {
  if (e instanceof StoreOff) return fail(503, "Penyimpanan online belum disambungkan.");
  console.error(e);
  return fail(500, "Terjadi kesalahan di server. Coba lagi.");
}
