/** Satu tabel undangan untuk unduhan Excel dan Google Sheet. */
import { ATTENDANCE, type Guest, type Invitee } from "./details";

export const HEADER = ["Nama", "Nomor WA", "Diundang (orang)", "Tautan undangan", "Status kirim", "Kehadiran", "Hadir (orang)", "Ucapan", "Waktu konfirmasi"];

/** `guests` berurutan dari yang terbaru; jawaban terakhir tiap nama yang dipakai. */
export function guestTable(invitees: Invitee[], guests: Guest[], guestUrl: string): (string | number)[][] {
  const replies = new Map<string, Guest>();
  for (const g of guests) if (!replies.has(g.name.toLowerCase())) replies.set(g.name.toLowerCase(), g);
  const listed = new Set(invitees.map((i) => i.name.toLowerCase()));
  const reply = (r: Guest | undefined) => (r ? [ATTENDANCE[r.attendance], r.count, r.message, new Date(r.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })] : ["Belum konfirmasi", "", "", ""]);
  return [
    HEADER,
    ...invitees.map((i) => [i.name, i.phone, i.pax || "", `${guestUrl}?to=${encodeURIComponent(i.name)}`, i.sent ? "Sudah dikirim" : "Belum", ...reply(replies.get(i.name.toLowerCase()))]),
    // Tamu yang mengisi buku tamu tetapi tidak ada di daftar.
    ...[...replies].filter(([name]) => !listed.has(name)).map(([, r]) => [r.name, "", "", "(tidak ada di daftar)", "", ...reply(r)]),
  ];
}
