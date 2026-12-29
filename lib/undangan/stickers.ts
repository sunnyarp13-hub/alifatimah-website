/** Hiasan yang bisa ditaruh di sampul. Gambar: Microsoft Fluent Emoji 3D (MIT), lihat public/undangan/stiker/LICENSE. */
export const STICKER_GROUPS = {
  "Bunga & daun": { bouquet: "Buket bunga", rose: "Mawar", tulip: "Tulip", cherry_blossom: "Sakura", sunflower: "Bunga matahari", hibiscus: "Kembang sepatu", potted_plant: "Tanaman pot", palm_tree: "Pohon palem", herb: "Daun" },
  "Langit": { star: "Bintang", glowing_star: "Bintang bersinar", sparkles: "Kerlip", crescent_moon: "Bulan", cloud: "Awan", rainbow: "Pelangi", butterfly: "Kupu-kupu", dove: "Merpati" },
  "Lucu": { cat: "Kucing", cat_face: "Wajah kucing", rabbit_face: "Kelinci", teddy_bear: "Boneka beruang", ribbon: "Pita", balloon: "Balon", wrapped_gift: "Kado", love_letter: "Surat cinta", ring: "Cincin" },
  "Taman": { fountain: "Air mancur", rock: "Batu", bird: "Burung" },
  "Gaya": { handbag: "Tas", headphone: "Headset", mobile_phone: "HP", camera: "Kamera", crown: "Mahkota", video_game: "Stik game", hot_beverage: "Kopi" },
} as const;

export const STICKERS: Record<string, string> = Object.assign({}, ...Object.values(STICKER_GROUPS));
export const MAX_STICKERS = 15;
export const stickerUrl = (id: string) => `/undangan/stiker/${id}.png`;

/** `x`,`y`: titik tengah dalam persen sampul; `size`: persen lebar sampul; `turn`: derajat. */
export interface Sticker { id: string; x: number; y: number; size: number; turn: number; flip: boolean }

const num = (v: unknown, min: number, max: number, or: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : or);
export const sanitizeStickers = (input: unknown): Sticker[] =>
  (Array.isArray(input) ? input : []).slice(0, MAX_STICKERS).flatMap((v) => {
    const s = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
    return typeof s.id === "string" && Object.hasOwn(STICKERS, s.id) ? [{ id: s.id, x: num(s.x, 0, 100, 50), y: num(s.y, 0, 100, 50), size: num(s.size, 8, 60, 22), turn: num(s.turn, -180, 180, 0), flip: s.flip === true }] : [];
  });
