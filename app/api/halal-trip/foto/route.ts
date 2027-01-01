import { addPhoto } from "@/lib/halal-trip-store";
import { fail, readBody } from "@/lib/undangan/http";
import { broken, refuse } from "../guard";

export async function POST(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const data = (await readBody(request, 900_000))?.data;
  if (typeof data !== "string" || !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(data)) return fail(400, "Foto tidak terbaca atau terlalu besar.");
  try { return Response.json({ url: await addPhoto(data) }, { status: 201 }); }
  catch (e) { return broken(e); }
}
