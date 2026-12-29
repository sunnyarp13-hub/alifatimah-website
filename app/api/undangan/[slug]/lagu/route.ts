import { fail, limited, storeError } from "@/lib/undangan/http";
import { MAX_SONG, SONG_PART, isMp3 } from "@/lib/undangan/music";
import { getSong, isOwner, saveSong } from "@/lib/undangan/store";

type Context = { params: Promise<{ slug: string }> };

/** Dikirim mengalir: jawaban utuh di atas 4,5 MB ditolak hosting. */
function stream(data: Buffer) {
  let at = 0;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (at >= data.length) return controller.close();
      controller.enqueue(new Uint8Array(data.subarray(at, (at += 65_536))));
    },
  });
}

/** Melayani MP3 ke pemutar; iPhone mewajibkan dukungan permintaan sebagian (Range). */
export async function GET(request: Request, { params }: Context) {
  const { slug } = await params;
  try {
    const song = await getSong(slug);
    if (!song) return fail(404, "Lagu tidak ada.");
    const headers = { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" };
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
    if (!range || (!range[1] && !range[2])) return new Response(stream(song), { headers: { ...headers, "Content-Length": String(song.length) } });
    const start = range[1] ? Number(range[1]) : Math.max(0, song.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), song.length - 1) : song.length - 1;
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${song.length}` } });
    return new Response(stream(song.subarray(start, end + 1)), { status: 206, headers: { ...headers, "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${song.length}` } });
  } catch (e) { return storeError(e); }
}

/** `?part=0,1,2…` berurutan; potongan pertama menggantikan lagu lama. */
export async function PUT(request: Request, { params }: Context) {
  const { slug } = await params;
  if (limited(request, "lagu", 60)) return fail(429, "Terlalu banyak unggahan. Coba lagi sebentar.");
  const tooBig = "Lagu terlalu besar (maksimal 12 MB).";
  const part = Number(new URL(request.url).searchParams.get("part") ?? 0);
  if (!Number.isInteger(part) || part < 0 || part * SONG_PART >= MAX_SONG) return fail(413, tooBig);
  if (Number(request.headers.get("content-length") ?? 0) > SONG_PART) return fail(413, "Potongan lagu terlalu besar.");
  try {
    if (!(await isOwner(slug, request.headers.get("x-kunci") ?? ""))) return fail(403, "Tautan kelola tidak cocok.");
    const data = Buffer.from(await request.arrayBuffer());
    if (data.length > SONG_PART) return fail(413, "Potongan lagu terlalu besar.");
    if (part === 0 && !isMp3(data)) return fail(400, "File bukan MP3.");
    const before = part === 0 ? Buffer.alloc(0) : await getSong(slug);
    if (!before || before.length !== part * SONG_PART) return fail(409, "Unggahan lagu terputus. Coba lagi.");
    if (before.length + data.length > MAX_SONG) return fail(413, tooBig);
    await saveSong(slug, Buffer.concat([before, data]));
    return Response.json({ ok: true });
  } catch (e) { return storeError(e); }
}
