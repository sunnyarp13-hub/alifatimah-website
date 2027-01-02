import { broken, refuse } from "@/app/api/halal-trip/guard";
import { addKitCode, listKitCodes, removeKitCode } from "@/lib/wedding-kit-access";
import { fail, readBody } from "@/lib/undangan/http";

export async function GET(request: Request) {
  const no = refuse(request);
  if (no) return no;
  try { return Response.json({ codes: await listKitCodes() }, { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { return broken(e); }
}

export async function POST(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const body = await readBody(request, 500);
  const client = typeof body?.client === "string" ? body.client.trim().slice(0, 60) : "";
  if (!client) return fail(400, "Isi nama klien.");
  try { return Response.json({ code: await addKitCode(client) }, { status: 201 }); }
  catch (e) { return broken(e); }
}

export async function DELETE(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const id = Number((await readBody(request, 500))?.id);
  if (!Number.isInteger(id) || id < 1000) return fail(400, "Data tidak valid.");
  try { await removeKitCode(id); return Response.json({ ok: true }); }
  catch (e) { return broken(e); }
}
