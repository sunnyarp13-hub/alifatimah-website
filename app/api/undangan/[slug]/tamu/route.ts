import { after } from "next/server";
import { sanitizeGuest } from "@/lib/undangan/details";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { syncSheet } from "@/lib/undangan/sheet";
import { addGuest, getInvitation, getInvitees } from "@/lib/undangan/store";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Satu gedung bisa memakai satu IP (Wi-Fi), jadi batasnya longgar.
  if (limited(request, "tamu", 80)) return fail(429, "Terlalu banyak kiriman. Coba lagi sebentar.");
  const guest = sanitizeGuest(await readBody(request, 4000));
  if (!guest) return fail(400, "Nama wajib diisi.");
  try {
    if (!(await getInvitation(slug))) return fail(404, "Undangan tidak ditemukan.");
    // Jumlah orang tidak boleh melebihi undangannya.
    const pax = (await getInvitees(slug)).find((g) => g.name.toLowerCase() === guest.name.toLowerCase())?.pax;
    if (pax) guest.count = Math.min(guest.count, pax);
    await addGuest(slug, guest);
    // Dikirim setelah tamu menerima jawaban, agar formulir tidak menunggu Google.
    after(() => syncSheet(slug, new URL(request.url).origin));
    return Response.json({ guest: { ...guest, createdAt: new Date().toISOString() } }, { status: 201 });
  } catch (e) { return storeError(e); }
}
