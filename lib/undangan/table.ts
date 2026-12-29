/** Satu tabel undangan untuk unduhan Excel dan Google Sheet. */
import { ATTENDANCE, isWishOnly, recordedBy, vipLabel, type Guest, type Invitee, type Present } from "./details";

export const HEADER = ["Nama", "Nomor WA", "Diundang (orang)", "Tautan undangan", "Status kirim", "Kehadiran", "Hadir (orang)", "Ucapan", "Waktu konfirmasi", "Datang hari H (orang)", "Jam datang", "Kategori", "Meja", "Pintu masuk", "Petugas", "Suvenir", "Alasan berhalangan", "Cara dicatat"];

/** `guests` berurutan dari yang terbaru; jawaban terakhir tiap nama yang dipakai. */
export function guestTable(invitees: Invitee[], guests: Guest[], guestUrl: string, present: Present[] = []): (string | number)[][] {
  const replies = new Map<string, Guest>();
  const wishes = new Map<string, string>();
  for (const g of guests) {
    const key = g.name.toLowerCase();
    if (g.message && !wishes.has(key)) wishes.set(key, g.message);
    if (!isWishOnly(g) && !replies.has(key)) replies.set(key, g);
  }
  // Yang hanya mengirim ucapan tetap masuk tabel.
  for (const g of guests) if (!replies.has(g.name.toLowerCase())) replies.set(g.name.toLowerCase(), g);
  const listed = new Set(invitees.map((i) => i.name.toLowerCase()));
  const reply = (r: Guest | undefined) => (r && !isWishOnly(r) ? [ATTENDANCE[r.attendance], r.count, wishes.get(r.name.toLowerCase()) ?? "", new Date(r.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })] : ["Belum konfirmasi", "", r?.message ?? "", ""]);
  const info = new Map(invitees.map((i) => [i.name.toLowerCase(), i]));
  const arrived = new Map(present.map((p) => [p.name.toLowerCase(), p]));
  const seen = (name: string) => {
    const p = arrived.get(name.toLowerCase());
    const i = info.get(name.toLowerCase());
    return [
      ...(p ? [p.count, new Date(p.createdAt).toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit" })] : ["", ""]),
      vipLabel(i), i?.table ?? "", p?.gate ?? "", p?.staff ?? "", p?.souvenir ? "Sudah diambil" : "", replies.get(name.toLowerCase())?.reason ?? "", recordedBy(p),
    ];
  };
  // Tamu yang datang tanpa ada di daftar maupun buku tamu.
  const walkIns = present.filter((p) => !listed.has(p.name.toLowerCase()) && !replies.has(p.name.toLowerCase()));
  return [
    HEADER,
    ...invitees.map((i) => [i.name, i.phone, i.pax || "", `${guestUrl}?to=${encodeURIComponent(i.name)}`, i.sent ? "Sudah dikirim" : "Belum", ...reply(replies.get(i.name.toLowerCase())), ...seen(i.name)]),
    // Tamu yang mengisi buku tamu tetapi tidak ada di daftar.
    ...[...replies].filter(([name]) => !listed.has(name)).map(([, r]) => [r.name, "", "", "(tidak ada di daftar)", "", ...reply(r), ...seen(r.name)]),
    ...walkIns.map((p) => [p.name, "", "", "(tidak ada di daftar)", "", ...reply(undefined), ...seen(p.name)]),
  ];
}
