import { inviteText, whatsapp } from "@/components/undangan/client";
import { guestTemplate, type Filled } from "@/lib/undangan/template";

const file = (filled: Filled[], name: string) =>
  new Response(new Uint8Array(guestTemplate(filled)), {
    headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${name}"` },
  });

/** Template kosong. */
export const GET = () => file([], "template-daftar-tamu.xlsx");

/** Daftar dari pengirim menjadi Excel berisi link. Tidak membaca atau menyimpan data apa pun. */
export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 600_000) return new Response("Daftar terlalu besar.", { status: 413 });
  let data: { slug?: unknown; title?: unknown; guests?: unknown };
  try { data = JSON.parse(body) ?? {}; } catch { return new Response("Data tidak terbaca.", { status: 400 }); }
  const slug = String(data.slug ?? "");
  if (!/^[a-z0-9-]{1,80}$/.test(slug) || !Array.isArray(data.guests)) return new Response("Data tidak lengkap.", { status: 400 });
  // Karakter kendali membuat file Excel rusak.
  const text = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\ufffe\uffff]/g, " ").slice(0, max);
  const base = `${new URL(request.url).origin}/undangan/${slug}`;
  const title = text(data.title, 130).toWellFormed();
  const filled = data.guests.slice(0, 1000).map((g): Filled => {
    const name = text(g?.name, 60).toWellFormed();
    const link = `${base}?to=${encodeURIComponent(name)}`, phone = text(g?.phone, 20);
    return { name, phone, pax: Number(g?.pax) || 0, vip: g?.vip === true, vvip: g?.vvip === true, sent: g?.sent === true, reply: text(g?.reply, 20), count: Number(g?.count) || "", reason: text(g?.reason, 200), arrived: Number(g?.arrived) || "", how: text(g?.how, 20), link, wa: whatsapp(inviteText(name, title, link), phone), side: text(g?.side, 40), category: text(g?.category, 40), address: text(g?.address, 120) };
  });
  return file(filled, `daftar-tamu-${slug}.xlsx`);
}
