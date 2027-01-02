
import { LOOKS } from "./looks";
import { youtubeId } from "./music";
import { SECTIONS } from "./sections";
import { sanitizeStickers, type Sticker } from "./stickers";

/** Data acara dan buku tamu. Dipakai di server dan klien; semua masukan dianggap tidak dipercaya. */
export interface Details {
  look: string; stickers: Sticker[]; /** Bagian yang dimatikan klien. */ hidden: string[]; title: string; quote: string; family: string;
  brideFull: string; brideParents: string; brideIg: string; groomFull: string; groomParents: string; groomIg: string;
  stories: Story[]; agenda: Agenda[];
  note: string; music: string; gifts: Gift[]; giftAddress: string;
  /** Salinan agenda dalam bentuk lama, agar data tetap terbaca oleh versi situs sebelumnya. */
  akad: string; resepsi: string; venue: string; address: string; maps: string;
}
/** `slot`: nomor foto milik cerita ini, tetap sama walau cerita lain dihapus. */
export interface Story { slot: number; title: string; text: string }
/** `date` kosong berarti memakai tanggal utama undangan. */
export interface Agenda { name: string; date: string; time: string; place: string; address: string; maps: string }
/** Amplop digital: hanya ditampilkan, tidak ada pembayaran lewat situs. */
export interface Gift { bank: string; number: string; holder: string }
export const MAX_GIFTS = 3;
export const MAX_AGENDA = 4;
export const MAX_PHOTOS = 6;
export const MAX_PHOTO = 300_000;
/** Nomor tempat foto: 0-5 galeri, lalu sampul dan mempelai; 12-15 love story. 9-11 dipakai versi lama. */
export const SLOT = { cover: 6, groom: 7, bride: 8 } as const;
export const STORY_SLOTS = [12, 13, 14, 15] as const;
export const SLOT_COUNT = 16;
export const percent = (v: unknown) => { const n = v === null || v === "" ? NaN : Number(v); return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 50; };
export const EMPTY_DETAILS: Details = { look: "", stickers: [], hidden: [], title: "", quote: "", family: "", brideFull: "", brideParents: "", brideIg: "", groomFull: "", groomParents: "", groomIg: "", stories: [], agenda: [], note: "", music: "", gifts: [], giftAddress: "", akad: "", resepsi: "", venue: "", address: "", maps: "" };

/** Nama tanpa nomor urut di depannya ("1 Bapak Budi", "45. Ibu Sari"), yang sering terbawa dari Excel. */
export const cleanName = (name: string) => name.replace(/^\s*(?:[([#]?\d+[)\]]?[\s.):,;_\-–—]*)+/, "").trim();

export const ATTENDANCE = { hadir: "Insya Allah hadir", ragu: "Masih ragu", tidak: "Berhalangan" } as const;
export type Attendance = keyof typeof ATTENDANCE;
/** `reason`: alasan berhalangan, hanya untuk pemilik undangan. */
export interface Guest { name: string; attendance: Attendance; count: number; message: string; reason: string; createdAt: string }
export const REASONS = ["Sakit", "Uzur syar'i", "Di luar kota / safar", "Pekerjaan atau acara lain", "Lainnya"] as const;
/** Ucapan tanpa konfirmasi disimpan sebagai "ragu" 0 orang; tidak boleh menimpa jawaban kehadiran. */
export const isWishOnly = (g: { attendance: Attendance; count: number }) => g.attendance === "ragu" && g.count === 0;

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const list = (v: unknown) => (Array.isArray(v) ? v : []).map(obj);
// Hanya tautan https yang boleh jadi tombol peta.
const https = (v: unknown) => { const s = text(v, 500); return /^https:\/\/\S+$/.test(s) ? s : ""; };
/** Nama akun Instagram dari "@nama" atau tautan profil. */
export const igHandle = (v: unknown) => { const s = text(v, 200).replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").split(/[/?#]/)[0]; return /^[A-Za-z0-9._]{1,30}$/.test(s) ? s : ""; };

/** Undangan lama hanya punya jam akad/resepsi dan satu tempat. */
function oldAgenda(d: Record<string, unknown>): Agenda[] {
  const at = { date: "", place: text(d.venue, 80), address: text(d.address, 200), maps: https(d.maps) };
  const timed = ([["Akad", d.akad], ["Resepsi", d.resepsi]] as const).map(([name, time]) => ({ name, time: text(time, 40), ...at })).filter((a) => a.time);
  return timed.length || !(at.place || at.address || at.maps) ? timed : [{ name: "Acara", time: "", ...at }];
}

export function sanitizeDetails(input: unknown): Details {
  const d = obj(input);
  const music = text(d.music, 300);
  const agenda = !Array.isArray(d.agenda) ? oldAgenda(d) : list(d.agenda).slice(0, MAX_AGENDA).map((a) => ({
    name: text(a.name, 40), date: /^\d{4}-\d{2}-\d{2}$/.test(String(a.date)) ? String(a.date) : "", time: text(a.time, 40),
    place: text(a.place, 80), address: text(a.address, 200), maps: https(a.maps),
  }));
  const used = new Set<number>();
  const stories = list(d.stories).map((s) => ({ slot: Number(s.slot), title: text(s.title, 60), text: text(s.text, 400) }))
    .filter((s) => (STORY_SLOTS as readonly number[]).includes(s.slot) && !used.has(s.slot) && Boolean(used.add(s.slot)));
  const main = agenda[0];
  return {
    look: LOOKS.some((l) => l.id === d.look) ? String(d.look) : "",
    stickers: sanitizeStickers(d.stickers),
    hidden: SECTIONS.map((s) => s.id).filter((id) => Array.isArray(d.hidden) && d.hidden.includes(id)),
    title: text(d.title, 80), quote: text(d.quote, 1500), family: text(d.family, 200),
    brideFull: text(d.brideFull, 60), brideParents: text(d.brideParents, 120), brideIg: igHandle(d.brideIg),
    groomFull: text(d.groomFull, 60), groomParents: text(d.groomParents, 120), groomIg: igHandle(d.groomIg),
    stories, agenda,
    note: text(d.note, 300),
    // Tautan YouTube lama tetap disimpan walau tidak diputar lagi.
    music: music === "upload" || youtubeId(music) ? music : "",
    // Baris kosong dipertahankan selama mengisi; yang kosong tidak ditampilkan.
    gifts: (Array.isArray(d.gifts) ? d.gifts : []).slice(0, MAX_GIFTS).map((v) => {
      const g = obj(v);
      const keep = (x: unknown, max: number) => (typeof x === "string" ? x.slice(0, max) : "");
      return { bank: keep(g.bank, 30), number: keep(g.number, 30), holder: keep(g.holder, 60) };
    }),
    giftAddress: text(d.giftAddress, 200),
    akad: agenda.find((a) => /akad/i.test(a.name))?.time ?? "", resepsi: agenda.find((a) => /resepsi/i.test(a.name))?.time ?? "",
    venue: main?.place ?? "", address: main?.address ?? "", maps: main?.maps ?? "",
  };
}

/** Daftar tamu yang diundang (disusun pemilik). */
/** `pax`: jumlah orang yang diundang; 0 = tidak ditentukan. */
export interface Invitee { name: string; phone: string; pax: number; sent: boolean; vip: boolean; vvip: boolean; table: string }
/** VVIP selalu juga terhitung VIP. */
export const vipLabel = (g?: { vip?: boolean; vvip?: boolean }) => (g?.vvip ? "VVIP" : g?.vip ? "VIP" : "");
export const MAX_INVITEES = 1000;
export function sanitizeInvitees(input: unknown): Invitee[] {
  const seen = new Set<string>();
  return (Array.isArray(input) ? input : []).slice(0, MAX_INVITEES * 2).map((v) => {
    const g = obj(v);
    return { name: cleanName(text(g.name, 60)), phone: text(g.phone, 30).replace(/[^\d+]/g, "").slice(0, 20), pax: Math.min(10, Math.max(0, Math.round(Number(g.pax)) || 0)), sent: g.sent === true, vip: g.vip === true || g.vvip === true, vvip: g.vvip === true, table: text(g.table, 10) };
  }).filter((g) => {
    // Satu nama satu tautan.
    const key = g.name.toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, MAX_INVITEES);
}

/** Tamu yang benar-benar datang di hari H. */
export interface Present { name: string; count: number; createdAt: string; gate: string; staff: string; souvenir: boolean; manual?: boolean }

/** Cara kehadiran dicatat; kosong bila kolomnya belum ada di database. */
export const recordedBy = (p: Present | undefined) => (p?.manual === undefined ? "" : p.manual ? "Input manual" : "Scan QR");

export function sanitizeGuest(input: unknown): Omit<Guest, "createdAt"> | null {
  const g = obj(input);
  const name = cleanName(text(g.name, 60));
  if (!name) return null;
  if (g.wish === true) { const message = text(g.message, 300); return message ? { name, attendance: "ragu", count: 0, message, reason: "" } : null; }
  const attendance = typeof g.attendance === "string" && Object.hasOwn(ATTENDANCE, g.attendance) ? (g.attendance as Attendance) : "ragu";
  const count = attendance === "tidak" ? 0 : Math.min(10, Math.max(1, Math.round(Number(g.count)) || 1));
  return { name, attendance, count, message: text(g.message, 300), reason: attendance === "tidak" ? text(g.reason, 200) : "" };
}
