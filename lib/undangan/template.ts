/** Template daftar tamu (.xlsx) dibuat tanpa pustaka tambahan. */
import { crc32, deflateRawSync } from "node:zlib";
import { REASONS, vipLabel } from "./details";

/** Rumus ditandai terpisah: nama tamu yang diawali "=" tetap dibaca sebagai teks. */
type Value = string | number | { f: string };

export type Filled = { name: string; phone: string; pax: number; vip: boolean; vvip: boolean; sent: boolean; reply: string; count: number | ""; reason: string; arrived: number | ""; how: string; link: string; wa: string; side: string; category: string; address: string };

/** Tanpa `filled`: template kosong. Dengan `filled`: daftar tamu berisi link jadi yang bisa diklik. */
export function guestTemplate(filled: Filled[] = []) {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const col = (i: number) => String.fromCharCode(65 + i);
  const cell = (r: number, i: number, v: Value, s: number) => {
    const at = `r="${col(i)}${r}" s="${s}"`;
    if (v === "") return `<c ${at}/>`;
    if (typeof v === "number") return `<c ${at}><v>${v}</v></c>`;
    if (typeof v === "object") return `<c ${at}><f>${esc(v.f)}</f></c>`;
    return `<c ${at} t="inlineStr"><is><t>${esc(v)}</t></is></c>`;
  };
  const row = (r: number, values: Value[], style: number | ((i: number) => number), ht?: number) => `<row r="${r}"${ht ? ` ht="${ht}" customHeight="1"` : ""}>${values.map((v, i) => cell(r, i, v, typeof style === "function" ? style(i) : style)).join("")}</row>`;
  const widths = (w: number[]) => `<cols>${w.map((n, i) => `<col min="${i + 1}" max="${i + 1}" width="${n}" customWidth="1"/>`).join("")}</cols>`;
  const sheet = (body: string) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${body}</worksheet>`;

  const head = ["No", "Nama Tamu", "Pihak", "Kategori", "Jumlah Undangan (orang)", "No. HP / WhatsApp", "Alamat", "Status Undangan", "Konfirmasi RSVP", "Akan Hadir (orang)", "Alasan Tidak Hadir", "Datang Hari H (orang)", "Cara Dicatat", "Link Undangan", ...(filled.length ? ["Kirim WA"] : [])];
  const FIRST = 6, LAST = Math.max(505, FIRST - 1 + filled.length);
  // Kolom F (nomor HP) berformat teks supaya angka 0 di depan tidak hilang.
  const bodyStyle = (i: number) => (i === 5 ? 4 : 3);
  let rows = row(1, ["DAFTAR TAMU UNDANGAN PERNIKAHAN"], 1, 24)
    + row(2, ["Cara pakai: tulis nama tamu mulai baris 6 (satu baris satu undangan, nama jangan kembar). Kolom kehadiran dan alasan terisi dari website saat Excel diunduh ulang. Cukup nama saja; No. HP / WhatsApp boleh dikosongkan. " + (filled.length ? "Link Undangan sudah jadi. Klik \"Kirim WA\" di kolom paling kanan untuk membuka WhatsApp dengan pesan tamu itu. Menambah tamu: tulis di baris kosong, impor lagi, lalu unduh ulang." : "Kolom Link Undangan biarkan kosong. Setelah diisi, simpan, lalu impor di Buku Tamu: Excel yang sama dengan link terisi akan terunduh. Baris 5 hanya contoh.")], 6, 34)
    + row(4, head, 2, 32)
    + row(5, ["Contoh", "Bapak Budi Santoso & Keluarga", "Mempelai Pria", "Keluarga", 2, "081234567890", "Bandung", "Belum Dikirim", "Belum Konfirmasi", "", ""], 5);
  for (let r = FIRST; r <= LAST; r++) {
    const g = filled[r - FIRST];
    rows += row(r, [r - FIRST + 1, g?.name ?? "", g?.side ?? "", g?.category || vipLabel(g), g?.pax || "", g?.phone ?? "", g?.address ?? "", g ? (g.sent ? "Sudah Dikirim" : "Belum Dikirim") : "", g?.reply ?? "", g?.count ?? "", g?.reason ?? "", g?.arrived ?? "", g?.how ?? "", g?.link ?? "", ...(g ? ["Kirim WA"] : [])], g ? (i) => (i >= 13 ? 7 : bodyStyle(i)) : bodyStyle);
  }
  // Dua tautan per baris: undangan (N) dan pesan WhatsApp (O).
  const targets = filled.flatMap((g, i) => [[`N${FIRST + i}`, g.link], [`O${FIRST + i}`, g.wa]]);
  const links = targets.map(([ref], i) => `<hyperlink ref="${ref}" r:id="rId${i + 1}"/>`).join("");
  const list = (c: string, values: string) => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${c}5:${c}${LAST}"><formula1>"${values}"</formula1></dataValidation>`;
  const validations = [list("C", "Mempelai Pria,Mempelai Wanita"), list("D", "Keluarga,Teman,Rekan Kerja,Tetangga,VIP,VVIP,Lainnya"), list("H", "Belum Dikirim,Sudah Dikirim"), list("I", "Belum Konfirmasi,Hadir,Masih Ragu,Tidak Hadir"),
    `<dataValidation type="whole" allowBlank="1" showErrorMessage="1" error="Isi angka 1 sampai 10." sqref="E5:E${LAST}"><formula1>1</formula1><formula2>10</formula2></dataValidation>`];
  const guests = sheet(`<sheetViews><sheetView workbookViewId="0" tabSelected="1"><pane xSplit="2" ySplit="4" topLeftCell="C5" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>`
    + widths([8, 32, 17, 14, 14, 20, 28, 16, 18, 13, 36, 14, 16, 90, 14]) + `<sheetData>${rows}</sheetData><mergeCells count="2"><mergeCell ref="A1:N1"/><mergeCell ref="A2:N2"/></mergeCells><dataValidations count="${validations.length}">${validations.join("")}</dataValidations>` + (links && `<hyperlinks>${links}</hyperlinks>`));

  const r = (c: string) => `'Daftar Tamu'!$${c}$${FIRST}:$${c}$${LAST}`;
  const totals = [["Jumlah undangan (nama)", { f: `COUNTA(${r("B")})` }], ["Total orang diundang", { f: `SUM(${r("E")})` }], ["Undangan sudah dikirim", { f: `COUNTIF(${r("H")},"Sudah Dikirim")` }], ["Konfirmasi hadir", { f: `COUNTIF(${r("I")},"Hadir")` }], ["Konfirmasi tidak hadir", { f: `COUNTIF(${r("I")},"Tidak Hadir")` }], ["Total orang akan hadir", { f: `SUM(${r("J")})` }], ...REASONS.map((x): Value[] => [`Tidak hadir: ${x}`, { f: `COUNTIF(${r("K")},"${x}*")` }]), ["Datang hari H (orang)", { f: `SUM(${r("L")})` }], ...["Scan QR", "Input manual"].map((x): Value[] => [`Dicatat lewat ${x} (undangan)`, { f: `COUNTIF(${r("M")},"${x}")` }])];
  const summary = sheet(widths([34, 14]) + `<sheetData>${row(1, ["RINGKASAN TAMU"], 1, 24)}${row(3, ["Keterangan", "Jumlah"], 2)}${totals.map((t, i) => row(i + 4, t, 3)).join("")}</sheetData>`);

  const xf = (font: number, fill: number, border: number, extra = "", align = 'vertical="center"') => `<xf numFmtId="0" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0" ${extra}><alignment ${align}/></xf>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
    + `<fonts count="6"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="15"/><color rgb="FF4B2354"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><i/><sz val="11"/><color rgb="FF7A6B80"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF5B4A61"/><name val="Calibri"/></font><font><u/><sz val="11"/><color rgb="FF0563C1"/><name val="Calibri"/></font></fonts>`
    + `<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF6B3A78"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF4EEF6"/></patternFill></fill></fills>`
    + `<borders count="2"><border/><border><left style="thin"><color rgb="FFD9CCE0"/></left><right style="thin"><color rgb="FFD9CCE0"/></right><top style="thin"><color rgb="FFD9CCE0"/></top><bottom style="thin"><color rgb="FFD9CCE0"/></bottom></border></borders>`
    + `<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="8">${xf(0, 0, 0)}${xf(1, 0, 0)}${xf(2, 2, 1, "", 'horizontal="center" vertical="center" wrapText="1"')}${xf(0, 0, 1)}<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1"/>${xf(3, 3, 1)}${xf(4, 0, 0, "", 'vertical="center" wrapText="1"')}${xf(5, 0, 1)}</cellXfs></styleSheet>`;

  const ns = "http://schemas.openxmlformats.org", ss = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const files = {
    "[Content_Types].xml": `${xml}<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ss}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${ss}.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${ss}.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="${ss}.worksheet+xml"/></Types>`,
    "_rels/.rels": `${xml}<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${xml}<workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${ns}/officeDocument/2006/relationships"><sheets><sheet name="Daftar Tamu" sheetId="1" r:id="rId1"/><sheet name="Ringkasan" sheetId="2" r:id="rId2"/></sheets><definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">'Daftar Tamu'!$4:$4</definedName></definedNames><calcPr fullCalcOnLoad="1"/></workbook>`,
    "xl/_rels/workbook.xml.rels": `${xml}<Relationships xmlns="${ns}/package/2006/relationships">${[1, 2].map((i) => `<Relationship Id="rId${i}" Type="${ns}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`).join("")}<Relationship Id="rId3" Type="${ns}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": styles, "xl/worksheets/sheet1.xml": guests, "xl/worksheets/sheet2.xml": summary,
    ...(filled.length && { "xl/worksheets/_rels/sheet1.xml.rels": `${xml}<Relationships xmlns="${ns}/package/2006/relationships">${targets.map(([, url], i) => `<Relationship Id="rId${i + 1}" Type="${ns}/officeDocument/2006/relationships/hyperlink" Target="${esc(url)}" TargetMode="External"/>`).join("")}</Relationships>` }),
  };
  return zipFiles(files);
}

/** Berkas XML menjadi satu arsip .xlsx. */
export function zipFiles(files: Record<string, string>) {
  const parts: Buffer[] = [], central: Buffer[] = []; let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const n = Buffer.from(name), raw = Buffer.from(text), data = deflateRawSync(raw), crc = crc32(raw);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8); local.writeUInt16LE(33, 12); local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(n.length, 26);
    const dir = Buffer.alloc(46); dir.writeUInt32LE(0x02014b50, 0); dir.writeUInt16LE(20, 4); dir.writeUInt16LE(20, 6); dir.writeUInt16LE(8, 10); dir.writeUInt16LE(33, 14); dir.writeUInt32LE(crc, 16); dir.writeUInt32LE(data.length, 20); dir.writeUInt32LE(raw.length, 24); dir.writeUInt16LE(n.length, 28); dir.writeUInt32LE(at, 42);
    parts.push(local, n, data); central.push(dir, n); at += 30 + n.length + data.length;
  }
  const c = Buffer.concat(central), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length / 2, 8); end.writeUInt16LE(central.length / 2, 10); end.writeUInt32LE(c.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, c, end]);
}
