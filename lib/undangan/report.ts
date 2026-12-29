/** Laporan kehadiran untuk mempelai (.xlsx). HANYA untuk server. */
import { ATTENDANCE, REASONS, type Guest, type Invitee, type Present } from "./details";
import { guestTable } from "./table";
import { zipFiles } from "./template";

type Value = string | number;

export function attendanceReport(title: string, invitees: Invitee[], guests: Guest[], present: Present[]) {
  // Kolom guestTable: 0 nama, 2 diundang, 3 tautan, 5 kehadiran, 6 jumlah, 7 ucapan, 9 datang, 10 jam, 11 VIP, 12 meja, 16 alasan.
  const rows = guestTable(invitees, guests, "-", present).slice(1);
  const listed = rows.filter((r) => r[3] !== "(tidak ada di daftar)");
  const sum = (list: Value[][], i: number) => list.reduce((n, r) => n + (Number(r[i]) || 0), 0);
  const said = (label: string) => rows.filter((r) => r[5] === label);
  const yes = said(ATTENDANCE.hadir), no = said(ATTENDANCE.tidak), maybe = said(ATTENDANCE.ragu);
  const came = rows.filter((r) => r[9] !== "");

  const summary: Value[][] = [
    ["Konfirmasi dari tamu", "Undangan", "Orang"],
    ["Diundang (ada di daftar)", listed.length, sum(listed, 2) || ""],
    ["Insya Allah hadir", yes.length, sum(yes, 6)],
    ["Berhalangan", no.length, ""],
    ...REASONS.map((label): Value[] => [`   • ${label}`, no.filter((r) => String(r[16]).split(" — ")[0] === label).length, ""]),
    ["   • Tanpa alasan", no.filter((r) => !r[16]).length, ""],
    ["Masih ragu", maybe.length, sum(maybe, 6)],
    ["Belum konfirmasi", listed.filter((r) => r[5] === "Belum konfirmasi").length, ""],
    [],
    ["Kehadiran hari H (dari absensi)", "Undangan", "Orang"],
    ["Sudah datang", came.length, sum(came, 9)],
    ["Belum/tidak datang (dari daftar)", listed.filter((r) => r[9] === "").length, ""],
    ["Bilang hadir tetapi tidak datang", yes.filter((r) => r[9] === "").length, ""],
    ["Datang di luar daftar", came.filter((r) => r[3] === "(tidak ada di daftar)").length, sum(came.filter((r) => r[3] === "(tidak ada di daftar)"), 9)],
  ];
  const head = ["No", "Nama", "Kategori", "Meja", "Diundang (orang)", "Konfirmasi", "Akan hadir (orang)", "Alasan berhalangan", "Datang hari H (orang)", "Jam datang", "Ucapan"];
  const detail: Value[][] = [head, ...rows.map((r, i) => [i + 1, r[0], r[11], r[12], r[2], r[5], r[6], r[16], r[9], r[10], r[7]])];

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
    "xl/worksheets/sheet1.xml": sheet([38, 14, 10], summary, [0, summary.findIndex((r) => r[0] === "Kehadiran hari H (dari absensi)")], `Laporan Kehadiran ${title}`),
    "xl/worksheets/sheet2.xml": sheet([6, 30, 12, 8, 12, 18, 12, 36, 14, 10, 50], detail, [0], `Daftar Tamu ${title}`),
  });
}
