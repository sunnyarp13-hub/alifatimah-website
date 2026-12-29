import { isAdmin } from "@/lib/undangan/codes";
import { MAX_PHOTO, SLOT_COUNT, percent } from "@/lib/undangan/details";
import { fail, limited, storeError } from "@/lib/undangan/http";
import { getInvitation, getPhoto, isOwner, listPhotos, movePhoto, removePhoto, savePhoto } from "@/lib/undangan/store";

type Context = { params: Promise<{ slug: string }> };
function query(request: Request) {
  const q = new URL(request.url).searchParams;
  const n = Number(q.get("n") ?? "x");
  return { n: Number.isInteger(n) && n >= 0 && n < SLOT_COUNT ? n : null, x: percent(q.get("x")), y: percent(q.get("y")) };
}
/** Foto boleh diubah pemilik undangan atau admin Alifatimah. */
async function allowed(request: Request, slug: string) {
  if (isAdmin(request)) return Boolean(await getInvitation(slug));
  return isOwner(slug, request.headers.get("x-kunci") ?? "");
}

async function change(request: Request, { params }: Context, work: (slug: string, q: { n: number; x: number; y: number }) => Promise<Response | void>) {
  const { slug } = await params;
  if (limited(request, "foto", 200)) return fail(429, "Terlalu banyak perubahan. Coba lagi sebentar.");
  const { n, x, y } = query(request);
  if (n === null) return fail(400, "Tempat foto tidak dikenal.");
  try {
    if (!(await allowed(request, slug))) return fail(403, "Tidak punya akses. Buka dari tautan kelola atau halaman admin.");
    return (await work(slug, { n, x, y })) ?? Response.json({ photos: await listPhotos(slug) });
  } catch (e) { return storeError(e); }
}

export async function GET(request: Request, { params }: Context) {
  const { slug } = await params;
  const { n } = query(request);
  try {
    if (n === null) return Response.json({ photos: await listPhotos(slug) });
    const photo = await getPhoto(slug, n);
    if (!photo) return fail(404, "Foto tidak ada.");
    // Alamat memuat versi foto, jadi aman disimpan lama (menghemat kuota).
    return new Response(new Uint8Array(photo), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
  } catch (e) { return storeError(e); }
}

export const PUT = (request: Request, context: Context) => change(request, context, async (slug, { n, x, y }) => {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_PHOTO) return fail(413, "Foto terlalu besar.");
  const data = Buffer.from(await request.arrayBuffer());
  if (data.length > MAX_PHOTO) return fail(413, "Foto terlalu besar.");
  if (data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) return fail(400, "File bukan foto JPEG.");
  await savePhoto(slug, n, data, x, y);
});
export const PATCH = (request: Request, context: Context) => change(request, context, (slug, { n, x, y }) => movePhoto(slug, n, x, y));
export const DELETE = (request: Request, context: Context) => change(request, context, (slug, { n }) => removePhoto(slug, n));
