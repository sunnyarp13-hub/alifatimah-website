/**
 * HALAL TRIP: isi bawaan halaman /halal-trip. Setelah disimpan dari /halal-trip/admin,
 * yang tampil adalah data tersimpan, bukan daftar di bawah ini.
 * Harga bawaan adalah PERKIRAAN dari harga agen tur di pasaran (bukan penawaran vendor);
 * konfirmasi dulu, lalu sesuaikan lewat halaman admin.
 */
import { CREDITS } from "./halal-trip-photos";

export interface Trip {
  id: string;
  name: string;
  area: string;
  /** Kosong selama paketnya belum ada. */
  duration: string;
  /** Rupiah per pasangan. null = paket menyusul. */
  price: number | null;
  /** Penawaran khusus, boleh kosong. */
  offer: string;
  /** Satu baris satu isi: wisata atau fasilitas. */
  highlights: string;
  image: string;
}

export const HALAL_TRIP = { href: "/halal-trip", title: "Halal Trip" } as const;

export const PHOTOS: readonly { name: string; src: string }[] = Object.entries(CREDITS).map(([name, c]) => ({ name, src: c.src }));
const photo = (name: string) => CREDITS[name as keyof typeof CREDITS].src;

/** Foto bawaan atau foto yang diunggah dari halaman admin. */
export const validImage = (s: string) => PHOTOS.some((p) => p.src === s) || /^\/api\/halal-trip\/foto\/\d{4,10}$/.test(s);

const BASIC = "Hotel 1 malam untuk berdua + sarapan\nMobil & sopir selama di kota tujuan";

export const DEFAULT_TRIPS: Trip[] = [
  { id: "jogja-2d1n", name: "Yogyakarta Romantis", area: "DI Yogyakarta", duration: "2 Hari 1 Malam", price: 3_900_000, offer: "", image: photo("jogja"),
    highlights: `${BASIC}\nCandi Borobudur\nMalioboro & Keraton\nMakan malam romantis halal` },
  { id: "bandung-2d1n", name: "Bandung & Lembang Sejuk", area: "Jawa Barat", duration: "2 Hari 1 Malam", price: 4_500_000, offer: "", image: photo("bandung"),
    highlights: `${BASIC}\nKawah Putih Ciwidey\nWisata Lembang\nMakan malam romantis halal` },
  { id: "bali-2d1n", name: "Bali Manis Berdua", area: "Bali", duration: "2 Hari 1 Malam", price: 4_500_000, offer: "", image: photo("bali"),
    highlights: `${BASIC}\nDanau Beratan Bedugul\nSunset pantai\nRekomendasi tempat makan halal` },
  { id: "bali-3d2n", name: "Bali Honeymoon Lengkap", area: "Bali", duration: "3 Hari 2 Malam", price: 5_000_000, offer: "", image: photo("nusapenida"),
    highlights: "Hotel 2 malam untuk berdua + sarapan\nMobil & sopir selama di Bali\nUbud & Kintamani\nTanah Lot saat sunset\nRekomendasi tempat makan halal" },
  ...([
    ["lombok", "Lombok & Gili Trawangan", "Nusa Tenggara Barat", "Pantai berpasir putih di pulau yang mayoritas Muslim."],
    ["bajo", "Labuan Bajo", "Nusa Tenggara Timur", "Pulau Padar, Komodo, dan berlayar berdua."],
    ["rajaampat", "Raja Ampat", "Papua Barat Daya", "Gugusan pulau karst dan laut sebening kaca."],
    ["bromo", "Gunung Bromo", "Jawa Timur", "Matahari terbit di atas lautan awan."],
    ["toba", "Danau Toba", "Sumatera Utara", "Udara sejuk dan pemandangan danau."],
    ["belitung", "Belitung", "Bangka Belitung", "Pantai batu granit yang tenang."],
    ["bukittinggi", "Bukittinggi", "Sumatera Barat", "Ngarai Sianok dan kuliner Minang."],
    ["sabang", "Sabang, Pulau Weh", "Aceh", "Pantai tenang di ujung barat Indonesia."],
    ["derawan", "Kepulauan Derawan", "Kalimantan Timur", "Penyu, pasir putih, dan penginapan di atas air."],
    ["sumba", "Sumba", "Nusa Tenggara Timur", "Laguna, sabana, dan suasana yang sepi."],
  ] as const).map(([id, name, area, about]): Trip => ({ id, name, area, duration: "", price: null, offer: "", highlights: about, image: photo(id) })),
];

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function cleanTrips(input: unknown): Trip[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  return input.slice(0, 60).flatMap((item) => {
    const v = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const id = text(v.id, 60);
    const name = text(v.name, 80);
    if (!id || !name || seen.has(id)) return [];
    seen.add(id);
    const price = typeof v.price === "number" && Number.isFinite(v.price) && v.price > 0 ? Math.round(v.price) : null;
    const image = text(v.image, 400);
    return [{ id, name, area: text(v.area, 60), duration: text(v.duration, 40), price, offer: text(v.offer, 160),
      highlights: text(v.highlights, 800), image: validImage(image) ? image : PHOTOS[0].src }];
  });
}
