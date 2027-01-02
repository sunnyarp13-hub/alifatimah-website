import { after } from "next/server";
import { cleanName } from "@/lib/undangan/details";
import { fail, limited, readBody, storeError } from "@/lib/undangan/http";
import { isSheetUrl, syncBoth, syncSheet } from "@/lib/undangan/sheet";
import { addPresent, getCrm, getInvitation, getInvitees, getSheet, isStaff, listPresent, removePresent, setSouvenir } from "@/lib/undangan/store";

type Context = { params: Promise<{ slug: string }> };

// Hanya petugas penerima tamu (atau pemilik) yang boleh melihat daftar dan mencatat kehadiran.
async function refuse(request: Request, slug: string) {
  // Satu gedung sering berbagi satu IP dan memindai beruntun, jadi batasnya longgar.
  if (limited(request, "hadir", 3000)) return fail(429, "Terlalu banyak permintaan. Coba lagi sebentar.");
  return (await isStaff(slug, request.headers.get("x-kunci") ?? "")) ? null : fail(403, "Buka dulu tautan petugas dari pemilik undangan.");
}

export async function GET(request: Request, { params }: Context) {
  const { slug } = await params;
  try {
    const no = await refuse(request, slug);
    if (no) return no;
    const design = (await getInvitation(slug))!.design;
    return Response.json({
      title: `${design.bride} & ${design.groom}`,
      invitees: (await getInvitees(slug)).map(({ name, pax, vip, vvip, table }) => ({ name, pax, vip, vvip, table })),
      present: await listPresent(slug),
      // Petugas cukup tahu tersambung atau tidak; alamat sheet tidak ikut dikirim.
      sheet: isSheetUrl(await getSheet(slug).catch(() => "")) || isSheetUrl(await getCrm()),
    });
  } catch (e) { return storeError(e); }
}

export async function POST(request: Request, { params }: Context) {
  const { slug } = await params;
  try {
    const no = await refuse(request, slug);
    if (no) return no;
    const body = await readBody(request, 1000);
    const name = typeof body?.name === "string" ? cleanName(body.name.slice(0, 60)) : "";
    if (!name) return fail(400, "Nama wajib diisi.");
    const pax = (await getInvitees(slug)).find((g) => g.name.toLowerCase() === name.toLowerCase())?.pax || 10;
    const gate = typeof body?.gate === "string" ? body.gate.trim().slice(0, 30) : "";
    const staff = typeof body?.staff === "string" ? body.staff.trim().slice(0, 30) : "";
    await addPresent(slug, name, Math.min(pax, Math.max(1, Math.round(Number(body?.count)) || 1)), gate, staff, body?.manual === true);
    const origin = new URL(request.url).origin;
    // Input manual ditunggu, agar petugas melihat sendiri datanya sudah masuk spreadsheet.
    if (body?.manual === true) {
      const [own, crm] = await syncBoth(slug, origin);
      return Response.json({ sync: own === "off" ? crm : own, present: await listPresent(slug) });
    }
    after(() => syncSheet(slug, origin));
    return Response.json({ present: await listPresent(slug) });
  } catch (e) { return storeError(e); }
}

export async function PATCH(request: Request, { params }: Context) {
  const { slug } = await params;
  try {
    const no = await refuse(request, slug);
    if (no) return no;
    const body = await readBody(request, 1000);
    await setSouvenir(slug, typeof body?.name === "string" ? cleanName(body.name.slice(0, 60)) : "", body?.souvenir === true);
    after(() => syncSheet(slug, new URL(request.url).origin));
    return Response.json({ present: await listPresent(slug) });
  } catch (e) { return storeError(e); }
}

export async function DELETE(request: Request, { params }: Context) {
  const { slug } = await params;
  try {
    const no = await refuse(request, slug);
    if (no) return no;
    const body = await readBody(request, 1000);
    const name = typeof body?.name === "string" ? cleanName(body.name.slice(0, 60)) : "";
    await removePresent(slug, name);
    after(() => syncSheet(slug, new URL(request.url).origin));
    return Response.json({ present: await listPresent(slug) });
  } catch (e) { return storeError(e); }
}
