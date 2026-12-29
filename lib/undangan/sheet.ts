/** Mengirim tabel tamu ke Google Sheet milik pengantin lewat Apps Script. HANYA untuk server. */
import { getInvitees, getSheet, listGuests, listPresent } from "./store";
import { guestTable } from "./table";

// Hanya alamat Apps Script resmi, agar server tidak bisa disuruh memanggil alamat lain.
export const isSheetUrl = (url: string) => /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,200}\/exec$/.test(url);

/** Seluruh tabel dikirim ulang setiap kali, jadi aman bila satu kiriman sempat gagal. */
export async function syncSheet(slug: string, origin: string): Promise<"ok" | "off" | "failed"> {
  try {
    const url = await getSheet(slug);
    if (!isSheetUrl(url)) return "off";
    // Teks dari tamu tidak boleh dibaca Google Sheet sebagai rumus; nomor WA tetap teks.
    const safe = (v: string | number) => (typeof v === "string" && /^[=+\-@0\t\r]/.test(v) ? `'${v}` : v);
    const rows = guestTable(await getInvitees(slug), await listGuests(slug), `${origin}/undangan/u/${slug}`, await listPresent(slug).catch(() => [])).map((r) => r.map(safe));
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rows }), signal: AbortSignal.timeout(15_000) });
    return res.ok && (await res.text()).trim() === "ok" ? "ok" : "failed";
  } catch (e) {
    console.error(e);
    return "failed";
  }
}
