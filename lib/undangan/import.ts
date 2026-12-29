/** Membaca daftar tamu dari .xlsx, .csv, atau tempelan spreadsheet. Hanya untuk klien. */
import type { Invitee } from "./details";

/** Teks CSV/TSV menjadi baris dan kolom (mendukung tanda kutip). */
export function parseText(text: string): string[][] {
  const clean = text.replace(/^\ufeff/, "");
  const first = clean.split(/\r?\n/, 1)[0];
  const sep = first.includes("\t") ? "\t" : first.includes(";") ? ";" : ",";
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i], row = rows[rows.length - 1];
    if (quoted) {
      if (ch !== '"') row[row.length - 1] += ch;
      else if (clean[i + 1] === '"') row[row.length - 1] += clean[++i];
      else quoted = false;
    } else if (ch === '"' && row[row.length - 1] === "") quoted = true;
    else if (ch === sep) row.push("");
    else if (ch === "\n") rows.push([""]);
    else if (ch !== "\r") row[row.length - 1] += ch;
  }
  return rows;
}

/** Ambil isi file di dalam arsip zip (.xlsx) tanpa pustaka tambahan. */
async function unzip(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  let end = buffer.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("File Excel tidak bisa dibaca. Simpan sebagai .xlsx atau .csv.");
  const files = new Map<string, () => Promise<string>>();
  let at = view.getUint32(end + 16, true);
  for (let n = view.getUint16(end + 10, true); n > 0; n--) {
    const method = view.getUint16(at + 10, true), size = view.getUint32(at + 20, true), length = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    const name = new TextDecoder().decode(new Uint8Array(buffer, at + 46, length));
    files.set(name, async () => {
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const data = new Blob([new Uint8Array(buffer, start, size)]);
      return new Response(method === 0 ? data : data.stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    });
    at += 46 + length + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return files;
}

async function parseExcel(buffer: ArrayBuffer): Promise<string[][]> {
  const files = await unzip(buffer);
  const xml = async (name: string) => new DOMParser().parseFromString((await files.get(name)?.()) ?? "<x/>", "application/xml");
  const texts = (el: Element) => [...el.getElementsByTagName("t")].map((t) => t.textContent).join("");
  const shared = [...(await xml("xl/sharedStrings.xml")).getElementsByTagName("si")].map(texts);
  const sheet = [...files.keys()].filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))[0];
  if (!sheet) throw new Error("Lembar kerja tidak ditemukan di file Excel.");
  return [...(await xml(sheet)).getElementsByTagName("row")].map((row) => {
    const out: string[] = [];
    for (const c of row.getElementsByTagName("c")) {
      const column = [...(c.getAttribute("r") ?? "").replace(/\d/g, "")].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1;
      const value = c.getElementsByTagName("v")[0]?.textContent ?? "";
      const type = c.getAttribute("t");
      out[column < 0 ? out.length : column] = type === "s" ? (shared[Number(value)] ?? "") : type === "inlineStr" ? texts(c) : value;
    }
    return Array.from(out, (v) => v ?? "");
  });
}

/** Kolom tambahan di spreadsheet klien: tidak disimpan, hanya dikembalikan ke Excel berisi link. */
export type Extras = { side: string; category: string; address: string };

/** Kenali kolom nama dan nomor WA, dengan atau tanpa baris judul. */
export function toInvitees(rows: string[][]): (Invitee & Extras)[] {
  const filled = rows.filter((r) => r.some((v) => v.trim()));
  if (!filled.length) return [];
  // Template boleh punya judul dan petunjuk di atas baris nama kolom.
  const start = Math.max(0, filled.slice(0, 10).findIndex((r) => r.some((v) => /^(nama|name)\b/i.test(v.trim()))));
  const head = filled[start].map((v) => v.trim().toLowerCase());
  let name = head.findIndex((v) => /^(nama|name)\b/.test(v));
  // "Nomor meja" bukan nomor telepon.
  let phone = head.findIndex((v) => !/meja/.test(v) && /(wa\b|whatsapp|\bhp\b|telp|telepon|nomor|phone)/.test(v));
  const vip = head.findIndex((v) => /(vip|kategori)/.test(v));
  const table = head.findIndex((v) => /(meja|table)/.test(v));
  let pax = head.findIndex((v) => /(jumlah|orang|pax)/.test(v));
  const side = head.findIndex((v) => /pihak/.test(v));
  const category = head.findIndex((v) => /kategori/.test(v));
  const address = head.findIndex((v) => /alamat/.test(v));
  const hasHead = name >= 0;
  if (!hasHead) {
    // Kolom pertama berisi nomor urut: nama ada di kolom kedua.
    name = filled.every((r) => /^\d{1,4}$/.test(r[0]?.trim() ?? "")) ? 1 : 0;
    phone = name + 1;
    pax = name + 2;
  }
  // Baris bertanda "Contoh" di template tidak ikut diimpor.
  return filled.slice(hasHead ? start + 1 : 0).filter((r) => r[0]?.trim().toLowerCase() !== "contoh").map((r) => {
    let number = (r[phone] ?? "").trim();
    if (/^[\d.]+e\+?\d+$/i.test(number)) number = Number(number).toFixed(0);
    return { name: (r[name] ?? "").trim().replace(/ {2,}/g, " "), phone: number, pax: parseInt(r[pax] ?? "", 10) || 0, sent: false, vip: hasHead && /^(v?vip|ya|yes|y|1)$/i.test((r[vip] ?? "").trim()), vvip: hasHead && /^vvip$/i.test((r[vip] ?? "").trim()), table: hasHead ? (r[table] ?? "").trim() : "", side: hasHead ? (r[side] ?? "").trim() : "", category: hasHead ? (r[category] ?? "").trim() : "", address: hasHead ? (r[address] ?? "").trim() : "" };
  }).filter((g) => g.name);
}

export async function readGuestFile(file: File): Promise<(Invitee & Extras)[]> {
  if (file.size > 3_000_000) throw new Error("File terlalu besar (maksimal 3 MB).");
  if (/\.xls$/i.test(file.name)) throw new Error("Format .xls lama belum didukung. Simpan sebagai .xlsx atau .csv.");
  return toInvitees(/\.xlsx$/i.test(file.name) ? await parseExcel(await file.arrayBuffer()) : parseText(await file.text()));
}
