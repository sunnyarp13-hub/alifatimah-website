import { sanitize } from "@/lib/scene/config";
import { sanitizeDetails } from "@/lib/undangan/details";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { getInvitation, getInvitees, getSheet, isOwner, listGuests, listPresent, staffKey, updateInvitation } from "@/lib/undangan/store";

type Context = { params: Promise<{ slug: string }> };

// Hanya pemilik (pemegang kunci) yang boleh membaca daftar tamu lengkap dan mengubah undangan.
export async function GET(request: Request, { params }: Context) {
  const { slug } = await params;
  if (limited(request, "kelola", 120)) return fail(429, "Terlalu banyak percobaan.");
  try {
    if (!(await isOwner(slug, request.headers.get("x-kunci") ?? ""))) return fail(403, "Tautan kelola tidak cocok.");
    return Response.json({ invitation: await getInvitation(slug), guests: await listGuests(slug), invitees: await getInvitees(slug), sheet: await getSheet(slug), staff: await staffKey(slug), present: await listPresent(slug).catch(() => null) });
  } catch (e) { return storeError(e); }
}

export async function PUT(request: Request, { params }: Context) {
  const { slug } = await params;
  if (limited(request, "ubah", 40)) return fail(429, "Terlalu banyak percobaan.");
  const body = await readBody(request, 3_500_000);
  if (!body) return fail(413, "Data tidak valid atau gambar terlalu besar.");
  try {
    if (!(await isOwner(slug, request.headers.get("x-kunci") ?? ""))) return fail(403, "Tautan kelola tidak cocok.");
    await updateInvitation(slug, sanitize(body.design), sanitizeDetails(body.details));
    return Response.json({ slug });
  } catch (e) { return storeError(e); }
}
