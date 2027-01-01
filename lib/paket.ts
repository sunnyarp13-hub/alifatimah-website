/**
 * KATALOG PAKET WEDDING: isi bawaan halaman /paket, di bawah paket Intimate utama.
 * Disalin dari folder Drive "Pricelist alifatimah 2027".
 * Setelah disimpan dari /paket/admin, yang tampil adalah data tersimpan, bukan daftar di bawah ini.
 * Bila daftar di bawah diganti dengan price list baru, naikkan PRICE_LIST agar data lama tidak dipakai lagi.
 */
export const PRICE_LIST = "2027";

export const CATEGORIES = [
  { id: "intimate", title: "Habasyi Intimate", photo: { src: "/paket/intimate.jpg", width: 1060, height: 527 }, text: "Paket Habasyi di rumah (non-venue), dengan atau tanpa katering. Berbeda dengan paket Intimate Wedding utama yang sudah termasuk venue." },
  { id: "akad", title: "Ruby: Paket Akad", photo: { src: "/paket/akad.jpg", width: 780, height: 455 }, text: "Khusus akad di tempat sendiri (non-venue), tanpa katering. Bukan paket Intimate Wedding." },
  { id: "akad-katering", title: "Beryl: Akad + Katering", photo: { src: "/paket/akad-katering.jpg", width: 475, height: 393 }, text: "Khusus akad di tempat sendiri (non-venue), dengan katering 100 atau 350 pax. Bukan paket Intimate Wedding." },
  { id: "akad-venue", title: "Akad + Venue", photo: { src: "/paket/akad-venue.jpg", width: 1011, height: 760 }, text: "All-in 100 pax, sudah termasuk venue. Bukan paket Intimate Wedding." },
  { id: "intimate-venue", title: "Intimate + Venue", photo: null, text: "Intimate wedding dengan pilihan venue." },
  { id: "resepsi", title: "Resepsi", photo: null, text: "Paket resepsi." },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export interface Tier { label: string; price: number }
export interface Package {
  id: string;
  category: CategoryId;
  name: string;
  tiers: Tier[];
  /** Satu baris satu fasilitas. */
  facilities: string;
  /** Catatan singkat, boleh kosong. */
  note: string;
  show: boolean;
}

const lines = (...x: string[]) => x.join("\n");
/** Harga ditulis dalam juta rupiah. */
const jt = (label: string, value: number): Tier => ({ label, price: Math.round(value * 1_000_000) });
const pkg = (id: string, category: CategoryId, name: string, tiers: Tier[], facilities: string, note = "", show = true): Package =>
  ({ id, category, name, tiers, facilities, note, show });

const HABASYI_COMMON = ["Baju orang tua 4 stel", "Foto momen (full file)", "Video sinematik", "Entertainment", "MC & WO 2 crew"];
const HABASYI_CATERING = [
  "Katering Kerinci 100 pax: main course, nasi, pilihan ayam, ikan, sop, cah, kerupuk udang, air mineral, 2 dessert, 1 stall (penambahan Rp65.000/pax)",
  "Katering Lawu 350 pax: nasi, pilihan ayam, ikan, sop/soto, gado-gado/cah, kerupuk udang, air mineral, buah potong, soft drink, es krim",
  "Dengan katering: meja buffet/prasmanan, meja stall/dessert, alat katering, pramusaji, cleaning service",
];
const TENDA = "Di rumah (non-venue), belum termasuk tenda. Tambah tenda Rp3.000.000: tenda 60 m, panggung 4x3 m, kursi tamu + cover 50.";
const habasyi = (id: string, name: string, attire: string[], prices: [number, number, number]) =>
  pkg(id, "intimate", name,
    [jt("Tanpa katering", prices[0]), jt("Katering 100 pax", prices[1]), jt("Katering 350 pax", prices[2])],
    lines("Dekorasi backdrop maks. 4 m", "MUA pengantin wanita & ibu", ...attire, ...HABASYI_COMMON, ...HABASYI_CATERING), TENDA);

const WCC = "Bonus Wedding Content Creator untuk booking sebelum Lebaran.";
const ORTU = ["MUA pengantin wanita & ibu", "Attire baju akad sepasang", "Baju orang tua 4 stel", "Foto momen akad (full file)"];
const GOLD = ["Dekorasi backdrop maks. 3 m", ...ORTU, "Master of Ceremony"];
const PLATINUM = ["Dekorasi backdrop maks. 4 m", ...ORTU, "Video sinematik", "MC & WO"];
const SILVER = (attire: string) => ["Dekorasi backdrop maks. 3 m", attire, "Foto momen akad (full file)", "Master of Ceremony"];

const ruby = (id: string, name: string, items: string[], price: number) =>
  pkg(id, "akad", name, [jt("Tanpa katering", price)], lines(...items), WCC);

const buffet = (kerupuk: string) => [
  "Wedding buffet: nasi, pilihan ayam, ikan, sop, mie",
  `${kerupuk}, air mineral, 3 pilihan dessert`,
  "Meja buffet/prasmanan, meja dessert, alat katering, pramusaji, cleaning service",
];
const beryl = (id: string, name: string, items: string[], prices: [number, number]) =>
  pkg(id, "akad-katering", name, [jt("100 pax", prices[0]), jt("350 pax", prices[1])], lines(...items, ...buffet("Kerupuk udang")), WCC);

const AKAD_VENUE = lines(
  "Venue: sewa ruang di venue pilihan, ruang makeup, sound system",
  "Make up pengantin wanita, attire pengantin wanita & pria",
  "Crown/headpiece (tanpa siger), hand bouquet, mahar box",
  "Wedding buffet 100 pax, menu sesuai venue",
  "1 fotografer (4 jam), foto tanpa batas, 30 foto edit, semua file foto",
  "Wedding content creator: 1 crew (3 jam), recap sinematik 30 detik, semua file video",
  "MC & WO: rundown, technical meeting, 2 crew WO",
  "Dekorasi: backdrop kain/panel 3 m, ring/art panel, bunga artificial & palm",
  "2 flower lamp, uplighting, chandelier (opsional), permadani",
  "2 sofa stool/crossback, 1 kotak angpau, setup meja akad",
  "Gratis softlens normal, nail art, white henna, pasang & bongkar dekorasi",
);
const akadVenue = (id: string, name: string, price: number) => pkg(id, "akad-venue", name, [jt("All-in 100 pax", price)], AKAD_VENUE);

export const DEFAULT_PACKAGES: Package[] = [
  habasyi("habasyi-azalea", "Habasyi Azalea", ["Attire baju akad sepasang"], [17.6, 24.1, 30.9]),
  habasyi("habasyi-hazel", "Habasyi Hazel", ["Baju akad sepasang", "Baju resepsi sepasang"], [20.6, 27.1, 33.9]),

  ruby("ruby-silver", "Ruby Silver", SILVER("MUA & attire (sepasang baju akad)"), 9),
  ruby("ruby-gold", "Ruby Gold", GOLD, 11),
  ruby("ruby-platinum", "Ruby Platinum", PLATINUM, 13.5),

  beryl("beryl-silver", "Beryl Silver", SILVER("MUA & attire pengantin"), [15.5, 23.5]),
  beryl("beryl-gold", "Beryl Gold", GOLD, [17.5, 25.5]),
  beryl("beryl-platinum", "Beryl Platinum", PLATINUM, [20, 28]),

  akadVenue("av-injuk", "Saung Injuk", 18.2),
  akadVenue("av-ganesha", "Ganesha Cafe & Eatery", 18.85),
  akadVenue("av-haber", "Haber", 19.2),
  akadVenue("av-kabayan", "Mang Kabayan", 19.2),
  akadVenue("av-laksana", "Laksana Soreang", 19.2),
  akadVenue("av-anggur", "Saung Anggur", 19.2),
  akadVenue("av-ponyo", "Ponyo", 20.2),
  akadVenue("av-riung", "Riung Panyaungan", 20.7),
  akadVenue("av-selasih", "Kedai Selasih", 21.2),
  akadVenue("av-kanaya", "Kanaya Resto", 21.7),
  akadVenue("av-soreang", "Saung Soreang", 21.7),
  akadVenue("av-hotel88", "Hotel 88 Kopo", 22.7),
  akadVenue("av-nuuji", "Nuuji", 23.1),
  akadVenue("av-sakti", "Sakti Hotel", 23.2),
  akadVenue("av-sindang", "Sindang Reret", 24.2),
  akadVenue("av-tjendana", "Tjendana", 26.7),
];

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const MAX_PACKAGES = 120;

export function cleanPackages(input: unknown): Package[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  return input.slice(0, MAX_PACKAGES).flatMap((item) => {
    const v = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const id = text(v.id, 60);
    const name = text(v.name, 80);
    const category = CATEGORIES.find((c) => c.id === v.category)?.id;
    if (!id || !name || !category || seen.has(id)) return [];
    seen.add(id);
    const tiers = (Array.isArray(v.tiers) ? v.tiers : []).slice(0, 8).flatMap((t) => {
      const price = Number((t as Tier | null)?.price);
      return Number.isFinite(price) && price > 0 ? [{ label: text((t as Tier).label, 60), price: Math.round(price) }] : [];
    });
    return [{ id, category, name, tiers, facilities: text(v.facilities, 2000), note: text(v.note, 200), show: v.show !== false }];
  });
}
