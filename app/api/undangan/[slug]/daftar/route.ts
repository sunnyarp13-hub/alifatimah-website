import { after } from "next/server";
import { sanitizeInvitees } from "@/lib/undangan/details";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { syncSheet } from "@/lib/undangan/sheet";
import { isOwner, saveInvitees } from "@/lib/undangan/store";

// Daftar undangan (nama dan nomor WA) hanya boleh diubah pemilik.
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (limited(request, "daftar", 600)) return fail(429, "Terlalu banyak perubahan. Coba lagi sebentar.");
  const body = await readBody(request, 300_000);
  if (!body) return fail(413, "Daftar terlalu besar.");
  try {
    if (!(await isOwner(slug, request.headers.get("x-kunci") ?? ""))) return fail(403, "Tautan kelola tidak cocok.");
    const invitees = sanitizeInvitees(body.invitees);
    await saveInvitees(slug, invitees);
    after(() => syncSheet(slug, new URL(request.url).origin));
    return Response.json({ invitees });
  } catch (e) { return storeError(e); }
}
