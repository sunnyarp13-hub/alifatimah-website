import { youtubeId } from "./music";

/** Data acara dan buku tamu. Dipakai di server dan klien; semua masukan dianggap tidak dipercaya. */
export interface Details { akad: string; resepsi: string; venue: string; address: string; maps: string; note: string; music: string }
export const EMPTY_DETAILS: Details = { akad: "", resepsi: "", venue: "", address: "", maps: "", note: "", music: "" };

export const ATTENDANCE = { hadir: "Insya Allah hadir", ragu: "Masih ragu", tidak: "Berhalangan" } as const;
export type Attendance = keyof typeof ATTENDANCE;
export interface Guest { name: string; attendance: Attendance; count: number; message: string; createdAt: string }

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

export function sanitizeDetails(input: unknown): Details {
  const d = obj(input);
  const maps = text(d.maps, 500), music = text(d.music, 300);
  return {
    akad: text(d.akad, 40), resepsi: text(d.resepsi, 40), venue: text(d.venue, 80), address: text(d.address, 200),
    // Hanya tautan https yang boleh jadi tombol peta.
    maps: /^https:\/\/\S+$/.test(maps) ? maps : "",
    note: text(d.note, 300),
    music: music === "upload" || youtubeId(music) ? music : "",
  };
}

/** Daftar tamu yang diundang (disusun pemilik). */
/** `pax`: jumlah orang yang diundang; 0 = tidak ditentukan. */
export interface Invitee { name: string; phone: string; pax: number; sent: boolean }
export const MAX_INVITEES = 1000;
export function sanitizeInvitees(input: unknown): Invitee[] {
  const seen = new Set<string>();
  return (Array.isArray(input) ? input : []).slice(0, MAX_INVITEES * 2).map((v) => {
    const g = obj(v);
    return { name: text(g.name, 60), phone: text(g.phone, 30).replace(/[^\d+]/g, "").slice(0, 20), pax: Math.min(10, Math.max(0, Math.round(Number(g.pax)) || 0)), sent: g.sent === true };
  }).filter((g) => {
    // Satu nama satu tautan.
    const key = g.name.toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, MAX_INVITEES);
}

/** Tamu yang benar-benar datang di hari H. */
export interface Present { name: string; count: number; createdAt: string }

export function sanitizeGuest(input: unknown): Omit<Guest, "createdAt"> | null {
  const g = obj(input);
  const name = text(g.name, 60);
  if (!name) return null;
  const attendance = typeof g.attendance === "string" && Object.hasOwn(ATTENDANCE, g.attendance) ? (g.attendance as Attendance) : "ragu";
  const count = attendance === "tidak" ? 0 : Math.min(10, Math.max(1, Math.round(Number(g.count)) || 1));
  return { name, attendance, count, message: text(g.message, 300) };
}
