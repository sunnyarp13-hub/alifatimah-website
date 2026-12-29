/** Bagian undangan yang boleh dimatikan klien. Isiannya tetap disimpan, hanya tidak ditampilkan. */
import type { Details } from "./details";

export const SECTIONS = [
  { id: "kutipan", label: "Kutipan / doa" },
  { id: "cerita", label: "Love story" },
  { id: "galeri", label: "Galeri foto" },
  { id: "lagu", label: "Lagu latar" },
  { id: "hitung", label: "Hitung mundur" },
  { id: "peta", label: "Peta lokasi" },
  { id: "hadiah", label: "Amplop digital / Gift" },
  { id: "rsvp", label: "Konfirmasi hadir" },
  { id: "ucapan", label: "Ucapan & doa" },
  { id: "keluarga", label: "Keluarga pengundang" },
  { id: "hiasan", label: "Hiasan / stiker" },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

export const shows = (d: { hidden: string[] }, id: SectionId) => !d.hidden.includes(id);

/** Buang isian bagian yang dimatikan, supaya tidak ikut terkirim ke HP tamu (mis. nomor rekening). */
export function visible(d: Details): Details {
  const out = { ...d };
  if (!shows(d, "kutipan")) out.quote = "";
  if (!shows(d, "cerita")) out.stories = [];
  if (!shows(d, "lagu")) out.music = "";
  if (!shows(d, "hadiah")) { out.gifts = []; out.giftAddress = ""; }
  if (!shows(d, "keluarga")) out.family = "";
  if (!shows(d, "hiasan")) out.stickers = [];
  return out;
}
