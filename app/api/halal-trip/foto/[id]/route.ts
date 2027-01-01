import { connection } from "next/server";
import { getPhoto } from "@/lib/halal-trip-store";
import { fail } from "@/lib/undangan/http";
import { broken } from "../../guard";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!/^\d{4,10}$/.test(id)) return fail(404, "Foto tidak ditemukan.");
  try {
    const photo = await getPhoto(Number(id));
    return photo
      ? new Response(photo, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } })
      : fail(404, "Foto tidak ditemukan.");
  } catch (e) { return broken(e); }
}
