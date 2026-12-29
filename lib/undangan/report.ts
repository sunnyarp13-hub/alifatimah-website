/** Laporan kehadiran untuk mempelai (.xlsx). HANYA untuk server. */
import { ATTENDANCE, REASONS, type Guest, type Invitee, type Present } from "./details";
import { guestTable } from "./table";
import { zipFiles } from "./template";

type Value = string | number;

const percent = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "");

/** Angka laporan; dipakai Excel dan PDF. Persentase dihitung dari undangan yang ada di daftar. */
export function summarize(invitees: Invitee[], guests: Guest[], present: Present[]) {
  // Kolom guestTable: 0 nama, 2 diundang, 3 tautan, 5 kehadiran, 6 jumlah, 7 ucapan, 9 datang, 10 jam, 11 VIP, 12 meja, 16 alasan, 17 cara dicatat.
  const rows = guestTable(invitees, guests, "-", present).slice(1);
  const listed = rows.filter((r) => r[3] !== "(tidak ada di daftar)");
  const sum = (list: Value[][], i: number) => list.reduce((n, r) => n + (Number(r[i]) || 0), 0);
  const all = listed.length;
  const line = (label: string, list: Value[][], people: Value = ""): Value[] => [label, list.length, people, percent(list.length, all)];
  const reasonOf = (r: Value[]) => String(r[16]).split(" — ")[0];

  const yes = listed.filter((r) => r[5] === ATTENDANCE.hadir), no = listed.filter((r) => r[5] === ATTENDANCE.tidak), maybe = listed.filter((r) => r[5] === ATTENDANCE.ragu);
  const came = listed.filter((r) => r[9] !== ""), absent = listed.filter((r) => r[9] === "");
  const walkIns = rows.filter((r) => r[3] === "(tidak ada di daftar)" && r[9] !== "");
  // Alasan yang dicocokkan dengan absensi: hanya tamu yang benar-benar tidak datang.
  const told = absent.filter((r) => r[5] === ATTENDANCE.tidak);

  const rsvp: Value[][] = [
    ["Diundang (ada di daftar)", all, sum(listed, 2) || "", percent(all, all)],
    line("Insya Allah hadir", yes, sum(yes, 6)),
    line("Berhalangan", no),
    line("Masih ragu", maybe, sum(maybe, 6)),
    line("Belum konfirmasi", listed.filter((r) => r[5] === "Belum konfirmasi")),
  ];
  const day: Value[][] = [
    line("Hadir", came, sum(came, 9)),
    ...["Scan QR", "Input manual"].map((how) => { const list = came.filter((r) => r[17] === how); return line(`   • lewat ${how}`, list, sum(list, 9)); }),
    line("Tidak hadir", absent),
    ...REASONS.map((label) => line(`   • ${label}`, told.filter((r) => reasonOf(r) === label))),
    line("   • Berhalangan tanpa alasan", told.filter((r) => !r[16])),
    line("   • Tanpa keterangan", absent.filter((r) => r[5] !== ATTENDANCE.tidak)),
    line("Bilang hadir tetapi tidak datang", yes.filter((r) => r[9] === "")),
    ["Datang di luar daftar", walkIns.length, sum(walkIns, 9), ""],
  ];
  // Tanpa satu pun absensi, angka "tidak hadir" belum berarti apa-apa.
  const recorded = came.length + walkIns.length > 0;
  const absentList = (recorded ? absent : no).map((r) => ({ name: String(r[0]), reason: String(r[16]) || (r[5] === ATTENDANCE.tidak ? "Berhalangan" : "Tanpa keterangan") }));
  return { rows, rsvp, day, recorded, absentList };
}

export function attendanceReport(title: string, invitees: Invitee[], guests: Guest[], present: Present[]) {
  const { rows, rsvp, day } = summarize(invitees, guests, present);
  const summary: Value[][] = [
    ["Konfirmasi dari tamu", "Undangan", "Orang", "Persen"],
    ...rsvp,
    [],
    ["Kehadiran hari H (dari absensi)", "Undangan", "Orang", "Persen"],
    ...day,
  ];
  const head = ["No", "Nama", "Kategori", "Meja", "Diundang (orang)", "Konfirmasi", "Akan hadir (orang)", "Alasan berhalangan", "Datang hari H (orang)", "Jam datang", "Ucapan", "Cara dicatat"];
  const detail: Value[][] = [head, ...rows.map((r, i) => [i + 1, r[0], r[11], r[12], r[2], r[5], r[6], r[16], r[9], r[10], r[7], r[3] === "(tidak ada di daftar)" && r[17] ? `${r[17]} (di luar daftar)` : r[17]])];

  const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, " ").toWellFormed().replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  // Teks ditulis sebagai teks biasa, jadi nama atau alasan yang diawali "=" tidak menjadi rumus.
  const cell = (v: Value, at: string, s: number) => (typeof v === "number" ? `<c r="${at}" s="${s}"><v>${v}</v></c>` : `<c r="${at}" s="${s}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`);
  const sheet = (widths: number[], table: Value[][], headings: number[], top: string) => {
    const all: Value[][] = [[top], [], ...table];
    const body = all.map((values, i) => `<row r="${i + 1}">${values.map((v, c) => cell(v, `${String.fromCharCode(65 + c)}${i + 1}`, i === 0 ? 1 : headings.includes(i - 2) ? 2 : 3)).join("")}</row>`).join("");
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${body}</sheetData></worksheet>`;
  };

  const ns = "http://schemas.openxmlformats.org", ss = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const xf = (font: number, fill: number, border: number) => `<xf numFmtId="0" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0"><alignment vertical="top" wrapText="${border}"/></xf>`;
  const styles = `${xml}<styleSheet xmlns="${ns}/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="15"/><color rgb="FF4B2354"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF6B3A78"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"><color rgb="FFD9CCE0"/></left><right style="thin"><color rgb="FFD9CCE0"/></right><top style="thin"><color rgb="FFD9CCE0"/></top><bottom style="thin"><color rgb="FFD9CCE0"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4">${xf(0, 0, 0)}<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0"/>${xf(2, 2, 1)}${xf(0, 0, 1)}</cellXfs></styleSheet>`;
  return zipFiles({
    "[Content_Types].xml": `${xml}<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ss}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${ss}.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${ss}.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="${ss}.worksheet+xml"/></Types>`,
    "_rels/.rels": `${xml}<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${xml}<workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${ns}/officeDocument/2006/relationships"><sheets><sheet name="Ringkasan" sheetId="1" r:id="rId1"/><sheet name="Daftar Tamu" sheetId="2" r:id="rId2"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `${xml}<Relationships xmlns="${ns}/package/2006/relationships">${[1, 2].map((i) => `<Relationship Id="rId${i}" Type="${ns}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`).join("")}<Relationship Id="rId3" Type="${ns}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": styles,
    "xl/worksheets/sheet1.xml": sheet([38, 14, 10, 10], summary, [0, summary.findIndex((r) => r[0] === "Kehadiran hari H (dari absensi)")], `Laporan Kehadiran ${title}`),
    "xl/worksheets/sheet2.xml": sheet([6, 30, 12, 8, 12, 18, 12, 36, 14, 10, 50, 28], detail, [0], `Daftar Tamu ${title}`),
  });
}
