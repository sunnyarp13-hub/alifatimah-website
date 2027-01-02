/** Mengirim tabel tamu ke Google Sheet (milik pengantin, dan CRM Alifatimah) lewat Apps Script. HANYA untuk server. */
import { clientName, getCrm, getInvitation, getInvitees, getSheet, listGuests, listPresent } from "./store";
import { guestTable, HEADER } from "./table";

// Hanya alamat Apps Script resmi, agar server tidak bisa disuruh memanggil alamat lain.
export const isSheetUrl = (url: string) => /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,200}\/exec$/.test(url);

// Teks dari tamu tidak boleh dibaca Google Sheet sebagai rumus; nomor WA tetap teks.
const safe = (v: string | number) => (typeof v === "string" && /^[=+\-@0\t\r]/.test(v) ? `'${v}` : v);
const table = async (slug: string, origin: string) =>
  guestTable(await getInvitees(slug), await listGuests(slug), `${origin}/undangan/${slug}`, await listPresent(slug).catch(() => []));

async function send(url: string, body: object): Promise<"ok" | "failed"> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(15_000) });
  return res.ok && (await res.text()).trim() === "ok" ? "ok" : "failed";
}

/** Seluruh tabel dikirim ulang setiap kali, jadi aman bila satu kiriman sempat gagal. */
async function syncOwn(slug: string, origin: string): Promise<"ok" | "off" | "failed"> {
  try {
    const url = await getSheet(slug);
    if (!isSheetUrl(url)) return "off";
    return await send(url, { rows: (await table(slug, origin)).map((r) => r.map(safe)) });
  } catch (e) {
    console.error(e);
    return "failed";
  }
}

/** CRM Alifatimah: tamu semua klien dalam satu tab; yang dikirim hanya baris undangan ini. */
export async function syncCrm(slug: string, origin: string): Promise<"ok" | "off" | "failed"> {
  try {
    const url = await getCrm();
    if (!isSheetUrl(url)) return "off";
    const invitation = await getInvitation(slug);
    if (!invitation) return "failed";
    const { bride, groom, date } = invitation.design;
    const lead = [slug, `${bride} & ${groom}`, date, await clientName(slug)];
    const rows = (await table(slug, origin)).slice(1).map((r) => [...lead, ...r]);
    return await send(url, { id: slug, header: ["ID undangan", "Acara", "Tanggal acara", "Klien", ...HEADER], rows });
  } catch (e) {
    console.error(e);
    return "failed";
  }
}

/** Dipanggil setiap data tamu berubah: sheet milik pengantin dan CRM sekaligus. */
export const syncBoth = (slug: string, origin: string) => Promise.all([syncOwn(slug, origin), syncCrm(slug, origin)]);
/** Status sheet milik pengantin saja. */
export const syncSheet = async (slug: string, origin: string) => (await syncBoth(slug, origin))[0];
