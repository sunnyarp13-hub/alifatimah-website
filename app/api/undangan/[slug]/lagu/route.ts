import { fail, limited, storeError } from "@/lib/undangan/http";
import { MAX_SONG, isMp3 } from "@/lib/undangan/music";
import { getSong, isOwner, saveSong } from "@/lib/undangan/store";

type Context = { params: Promise<{ slug: string }> };

/** Melayani MP3 ke pemutar; iPhone mewajibkan dukungan permintaan sebagian (Range). */
export async function GET(request: Request, { params }: Context) {
  const { slug } = await params;
  try {
    const song = await getSong(slug);
    if (!song) return fail(404, "Lagu tidak ada.");
    const headers = { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" };
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
    if (!range || (!range[1] && !range[2])) return new Response(new Uint8Array(song), { headers: { ...headers, "Content-Length": String(song.length) } });
    const start = range[1] ? Number(range[1]) : Math.max(0, song.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), song.length - 1) : song.length - 1;
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${song.length}` } });
    return new Response(new Uint8Array(song.subarray(start, end + 1)), { status: 206, headers: { ...headers, "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${song.length}` } });
  } catch (e) { return storeError(e); }
}

export async function PUT(request: Request, { params }: Context) {
  const { slug } = await params;
  if (limited(request, "lagu", 20)) return fail(429, "Terlalu banyak unggahan. Coba lagi sebentar.");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_SONG) return fail(413, "Lagu terlalu besar (maksimal 4 MB).");
  try {
    if (!(await isOwner(slug, request.headers.get("x-kunci") ?? ""))) return fail(403, "Tautan kelola tidak cocok.");
    const data = Buffer.from(await request.arrayBuffer());
    if (data.length > MAX_SONG) return fail(413, "Lagu terlalu besar (maksimal 4 MB).");
    if (!isMp3(data)) return fail(400, "File bukan MP3.");
    await saveSong(slug, data);
    return Response.json({ ok: true });
  } catch (e) { return storeError(e); }
}
