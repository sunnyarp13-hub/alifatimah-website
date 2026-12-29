/** Laporan kehadiran satu halaman (.pdf), dibuat tanpa pustaka tambahan. HANYA untuk server. */
import type { Guest, Invitee, Present } from "./details";
import { summarize } from "./report";

// Huruf bawaan PDF hanya mengenal Latin-1; tanda baca umum diganti, emoji dan aksara lain dibuang.
const plain = (s: string) => s.replace(/[—–]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/•/g, "-").replace(/[^\x20-\x7e\xa0-\xff]+/g, "").trim();
const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 3)}...` : s);

export function attendancePdf(title: string, invitees: Invitee[], guests: Guest[], present: Present[]) {
  const { rsvp, day, recorded, absentList } = summarize(invitees, guests, present);
  const PURPLE = "0.29 0.14 0.33", INK = "0.13 0.1 0.15", GREY = "0.45 0.42 0.47";
  const out: string[] = [];
  const write = (s: string, x: number, y: number, size = 10, bold = false, color = INK) =>
    out.push(`BT /F${bold ? 2 : 1} ${size} Tf ${color} rg 1 0 0 1 ${x} ${y} Tm (${plain(s).replace(/[\\()]/g, "\\$&")}) Tj ET`);
  const rule = (y: number) => out.push(`0.85 0.8 0.88 RG 0.7 w 50 ${y} m 545 ${y} l S`);

  write("LAPORAN KEHADIRAN", 50, 790, 11, true, GREY);
  write(cut(title, 50), 50, 765, 20, true, PURPLE);
  write(`Dibuat ${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long", timeStyle: "short" })} WIB`, 50, 748, 9, false, GREY);

  // Dua angka besar di atas: hari H bila sudah ada absensi, selain itu konfirmasi.
  const big = recorded ? [["Hadir", day[0]], ["Tidak hadir", day[1]]] as const : [["Akan hadir", rsvp[1]], ["Berhalangan", rsvp[2]]] as const;
  big.forEach(([label, row], i) => {
    const x = 50 + i * 250;
    out.push(`0.96 0.93 0.97 rg ${x} 662 245 70 re f`);
    write(String(row[3] || "0%"), x + 14, 692, 30, true, PURPLE);
    write(`${label}: ${row[1]} dari ${rsvp[0][1]} undangan`, x + 14, 672, 10);
  });

  let y = 636;
  const table = (heading: string, rows: (string | number)[][]) => {
    write(heading, 50, y, 12, true, PURPLE);
    write("Undangan", 340, y, 9, true, GREY); write("Orang", 420, y, 9, true, GREY); write("Persen", 490, y, 9, true, GREY);
    rule(y - 5);
    y -= 19;
    for (const r of rows) {
      write(String(r[0]).trim(), String(r[0]).startsWith(" ") ? 64 : 50, y);
      write(String(r[1]), 340, y); write(String(r[2]), 420, y); write(String(r[3]), 490, y);
      y -= 15;
    }
    y -= 12;
  };
  table("Konfirmasi dari tamu", rsvp);
  // Alasan yang tidak dipakai siapa pun dilewati supaya ringkas.
  if (recorded) table("Kehadiran hari H", day.filter((r) => !String(r[0]).startsWith(" ") || r[1] !== 0));
  else { write("Absensi hari H belum dicatat.", 50, y, 10, false, GREY); y -= 24; }

  if (absentList.length) {
    write(recorded ? "Yang tidak hadir" : "Yang berhalangan", 50, y, 12, true, PURPLE);
    rule(y - 5);
    y -= 19;
    // Yang menyebut alasan ditulis lebih dulu; sisanya ada di laporan Excel.
    const sorted = [...absentList].sort((a, b) => Number(a.reason === "Tanpa keterangan") - Number(b.reason === "Tanpa keterangan"));
    const room = Math.max(0, Math.floor((y - 60) / 14) + 1);
    const shown = sorted.length > room ? sorted.slice(0, Math.max(0, room - 1)) : sorted;
    for (const g of shown) { write(cut(g.name, 38), 50, y); write(cut(g.reason, 56), 260, y); y -= 14; }
    if (shown.length < sorted.length) write(`dan ${sorted.length - shown.length} lainnya, lihat laporan Excel.`, 50, y, 9, false, GREY);
  }
  write("Alifatimah Islamic Wedding Organizer", 50, 30, 9, false, GREY);

  const stream = out.join("\n");
  const font = (name: string) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    font("Helvetica"), font("Helvetica-Bold"),
    `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const at = objects.map((body, i) => { const start = pdf.length; pdf += `${i + 1} 0 obj\n${body}\nendobj\n`; return start; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}
