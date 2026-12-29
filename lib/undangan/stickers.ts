/** Hiasan yang bisa ditaruh di sampul: potongan foto asli, lihat public/undangan/stiker/LICENSE. */
export const STICKER_GROUPS = {
  "Bunga & daun": { rose: "Mawar merah muda", rose_white: "Mawar putih", tulip: "Tulip", bouquet: "Buket tulip", sunflower: "Bunga matahari", herb: "Daun monstera", palm_tree: "Daun palem", pampas: "Pampas" },
  "Langit": { crescent_moon: "Bulan sabit", moon: "Bulan", butterfly: "Kupu-kupu", dove: "Merpati" },
  "Hiasan": { ring: "Cincin", lantern: "Lentera", wrapped_gift: "Kado", cat: "Kucing" },
  "Gaya": { handbag: "Tas", headphone: "Headset", camera: "Kamera", hot_beverage: "Cangkir" },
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
